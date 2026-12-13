"""Fournisseurs d'IA interchangeables (choisis dans backend/.env). Les
erreurs ne contiennent jamais le texte envoyé ni la clé."""
import copy
import json
import time
import urllib.error
import urllib.request


class ErreurIA(Exception):
    pass


def _poster(url, entetes, corps, delai):
    requete = urllib.request.Request(url, data=json.dumps(corps).encode(),
                                     headers={'Content-Type': 'application/json', **entetes})
    try:
        with urllib.request.urlopen(requete, timeout=delai) as reponse:
            return json.loads(reponse.read())
    except urllib.error.HTTPError as e:
        raise ErreurIA('code HTTP %d' % e.code) from None
    except Exception as e:
        raise ErreurIA(type(e).__name__) from None


def _json_de(texte):
    texte = texte.strip()
    if texte.startswith('```'):
        texte = texte.strip('`').removeprefix('json').strip()
    try:
        return json.loads(texte)
    except ValueError:
        raise ErreurIA('réponse non JSON') from None


class FournisseurGemini:
    """Interactions API (essayée le 30/11/2026 avec gemini-3.5-flash-lite).
    `store: false` : sans lui, Google garde les échanges."""

    nom = 'gemini'
    URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'

    def __init__(self, modele, cle, delai):
        self.modele, self.cle, self.delai = modele, cle, delai

    def corps(self, consignes, demande, schema):
        return {
            'model': self.modele,
            'system_instruction': consignes,
            'input': demande,
            'store': False,
            'response_format': {'type': 'text', 'mime_type': 'application/json', 'schema': schema},
            'generation_config': {'max_output_tokens': 2048, 'thinking_level': 'low'},
        }

    def analyser(self, consignes, demande, schema):
        r = _poster(self.URL, {'x-goog-api-key': self.cle, 'Api-Revision': '2026-05-20'},
                    self.corps(consignes, demande, schema), self.delai)
        morceaux = [c.get('text', '') for etape in r.get('steps', []) if etape.get('type') == 'model_output'
                    for c in etape.get('content', []) if c.get('type') == 'text']
        if r.get('status') != 'completed' or not morceaux:
            raise ErreurIA('réponse incomplète')
        return _json_de(''.join(morceaux))


class FournisseurOpenAICompatible:
    """Toute API au format « chat/completions » (OpenAI, Mistral, DeepSeek…)."""

    nom = 'openai_compatible'

    def __init__(self, modele, cle, url, delai):
        self.modele, self.cle, self.url, self.delai = modele, cle, url.rstrip('/'), delai

    def analyser(self, consignes, demande, schema):
        corps = {
            'model': self.modele,
            'temperature': 0.1,
            'max_tokens': 2048,
            'response_format': {'type': 'json_object'},
            'messages': [
                {'role': 'system', 'content': consignes + '\nRéponds en JSON conforme à ce schéma : '
                                              + json.dumps(schema, ensure_ascii=False)},
                {'role': 'user', 'content': demande},
            ],
        }
        if 'openrouter.ai' in self.url:
            # Seulement des hébergeurs qui ne gardent pas les textes pour eux.
            corps['provider'] = {'data_collection': 'deny'}
        r = _poster(self.url + '/chat/completions', {'Authorization': 'Bearer ' + self.cle}, corps, self.delai)
        try:
            return _json_de(r['choices'][0]['message']['content'])
        except (KeyError, IndexError, TypeError):
            raise ErreurIA('réponse inattendue') from None


class FournisseurFactice:
    """Réponse fixe, sans réseau : pour les tests et la démonstration du
    parcours en ligne avant d'avoir une clé."""

    nom = 'factice'

    def analyser(self, consignes, demande, schema):
        ids = [ligne[1:ligne.index(']')] for ligne in demande.split('\n') if ligne.startswith('[ci_')]
        situations = [ligne[2:].split(' :')[0] for ligne in demande.split('\n') if ligne.startswith('- ')]
        return {
            'statut': 'reconnue',
            'situations': situations[:1],
            'articles': [{'id': i, 'pourquoi': 'Ce texte pourrait concerner les faits décrits.'} for i in ids[:2]],
            'explication': 'D’après les faits décrits, la loi pourrait s’appliquer. Un professionnel pourra le confirmer.',
        }


class FournisseurChaine:
    """Essaie les fournisseurs l'un après l'autre (autres clés, puis service
    de secours) dans un délai total. Celui qui échoue passe en dernier."""

    DELAI_MINIMAL = 1.5

    def __init__(self, fournisseurs, delai_total):
        self.fournisseurs = list(fournisseurs)
        self.delai_total = delai_total
        self.nom = '+'.join(dict.fromkeys(f.nom for f in self.fournisseurs))

    @staticmethod
    def _service_en_cause(erreur):
        # Délai dépassé, serveur en panne ou injoignable : toutes les clés de ce service sont touchées (une 429 ne vise qu'une clé).
        e = str(erreur)
        return e in ('TimeoutError', 'URLError', 'ConnectionError') or e.startswith('code HTTP 5')

    def analyser(self, consignes, demande, schema):
        fin = time.monotonic() + self.delai_total
        erreurs = []
        en_panne = set()
        for f in list(self.fournisseurs):
            if f.nom in en_panne:
                continue  # inutile d'essayer les autres clés d'un service en panne : on passe au suivant, sans perdre de temps
            reste = fin - time.monotonic()
            if reste < self.DELAI_MINIMAL:
                break
            copie = copy.copy(f)
            copie.delai = min(f.delai, reste)
            try:
                return copie.analyser(consignes, demande, schema)
            except ErreurIA as e:
                erreurs.append('%s : %s' % (f.nom, e))
                if self._service_en_cause(e):
                    en_panne.add(f.nom)
                if f in self.fournisseurs:
                    self.fournisseurs.remove(f)
                    self.fournisseurs.append(f)
        raise ErreurIA(' ; '.join(erreurs) or 'délai dépassé')


def creer_chaine(principal, secours, delai):
    """`principal` et `secours` : (nom, modele, cles, url) ; `cles` peut en
    contenir plusieurs, séparées par des virgules."""
    liste = []
    for nom, modele, cles, url in (principal, secours):
        for cle in [c.strip() for c in cles.split(',') if c.strip()] or ['']:
            f = creer_fournisseur(nom, modele, cle, url, delai)
            if f is not None:
                liste.append(f)
    if len(liste) < 2:
        return liste[0] if liste else None
    # Chaque essai est court, pour qu'il reste du temps pour le suivant.
    for f in liste:
        f.delai = max(delai / 2, FournisseurChaine.DELAI_MINIMAL)
    return FournisseurChaine(liste, delai)


def creer_fournisseur(nom, modele, cle, url, delai):
    if nom == 'factice':
        return FournisseurFactice()
    if nom == 'gemini' and cle:
        return FournisseurGemini(modele, cle, delai)
    if nom == 'openai_compatible' and cle and url:
        return FournisseurOpenAICompatible(modele, cle, url, delai)
    return None
