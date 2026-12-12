"""Bibliothèque : lecture des textes de loi du cerveau, sans rien envoyer de la personne.

Quatre routes en lecture seule : la liste des textes, les articles d'un texte, un article avec
ses voisins, et une recherche. Aucune donnée personnelle n'entre ni n'est conservée."""
import functools
import hashlib
import re
import unicodedata

from django.http import JsonResponse
from ninja import Router

from .services import service

router = Router()

MAX_RESULTATS = 40
MOTS_VIDES = {'que', 'qui', 'quoi', 'les', 'des', 'une', 'est', 'pas', 'sur', 'par', 'avec', 'dans', 'pour', 'mon',
              'ma', 'mes', 'son', 'ses', 'aux', 'faire', 'fait', 'quel', 'quelle', 'quels', 'comment', 'puis',
              'peut', 'doit', 'sont', 'etre', 'avoir', 'vous', 'nous', 'elle', 'ils', 'cette', 'ces', 'ont'}
APERCU = 150


def _norm(texte):
    t = unicodedata.normalize('NFD', (texte or '').lower())
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))).strip()


def _cle_texte(article):
    """Un texte de loi = le préfixe de l'identifiant avant « # », sinon le nom de la loi."""
    brut = article['id'].split('#', 1)[0] if '#' in article['id'] else article['loi']
    return hashlib.sha1(brut.encode('utf-8')).hexdigest()[:10]


@functools.lru_cache(maxsize=1)
def _index(version):
    c = service().cerveau
    textes, ordre = {}, {}
    for i, a in c.article.items():
        k = _cle_texte(a)
        t = textes.setdefault(k, {'id': k, 'titre': a['loi'], 'domaine': a.get('domaine', 'vbg'), 'ids': []})
        ordre[i] = (k, len(t['ids']))
        t['ids'].append(i)
    normes = {i: _norm(a['reference'] + ' ' + a['loi'] + ' ' + a['texte'][:1500]) for i, a in c.article.items()}
    return textes, ordre, normes


def _resume(a):
    plat = _TITRE.sub('', ' '.join(a['texte'].split())).strip()  # le titre de la partie suivante n'est pas le sujet de cet article
    return {'id': a['id'], 'reference': a['reference'], 'apercu': plat[:APERCU]}


_CLASSES = {'a': '[aàâä]', 'e': '[eéèêë]', 'i': '[iîï]', 'o': '[oôö]', 'u': '[uùûü]', 'c': '[cç]'}


def _motif(mot):
    return ''.join(_CLASSES.get(c, re.escape(c)) for c in mot)


def _extrait(texte, mots):
    """Un extrait centré sur le premier mot cherché, pour voir tout de suite de quoi parle l'article."""
    plat = ' '.join(texte.split())
    m = re.search('|'.join(_motif(x) for x in mots), plat, re.I) if mots else None
    if not m:
        return plat[:APERCU]
    debut = max(0, m.start() - 50)
    if debut:
        espace = plat.rfind(' ', 0, debut)
        debut = espace + 1 if espace != -1 else debut
    return ('… ' if debut else '') + plat[debut:debut + APERCU + 30]


_MOTS_TITRE = r'(?:LIVRE|TITRE|CHAPITRE|SECTION|SOUS[- ]SECTION|PARTIE)'
_TITRE = re.compile(r"(" + _MOTS_TITRE + r"\s+(?:[IVXLC]+|\d+(?:ER|ÈRE)?|PREMIER|PREMIÈRE|UNIQUE|PRÉLIMINAIRE)\b(?:[\s:.\-–]+[A-ZÀ-ÖØ-Þ0-9'’ ,/()\-]{3,150})?)\s*$")
_DECOUPE = re.compile(r"^(" + _MOTS_TITRE + r")\s+(\S+)\s*[:.\-–]*\s*(.*)$")


def _sections(ids, articles):
    """Les titres de parties (« Section 3 · Contrat stage… ») se trouvent à la fin de l'article qui les précède dans le texte brut."""
    sortie = []
    for k, i in enumerate(ids[:-1]):
        fin = ' '.join(articles[i]['texte'].split())[-260:]
        m = _TITRE.search(fin)
        if not m:
            continue
        h = m.group(1).strip()
        morceaux = []
        for part in re.split(r'(?=\b' + _MOTS_TITRE + r'\s)', h):
            part = part.strip()
            if not part:
                continue
            d = _DECOUPE.match(part)
            if d:
                mot, num, reste = d.groups()
                morceaux.append(mot.capitalize() + ' ' + num + (' · ' + reste.strip().capitalize() if reste.strip() else ''))
            else:
                morceaux.append(part.capitalize())
        titre = ' › '.join(morceaux)
        if sortie and sortie[-1]['titre'] == titre:
            continue
        sortie.append({'avant': ids[k + 1], 'titre': titre})
    return sortie


@router.get('')
def liste(request):
    s = service()
    textes, _, _ = _index(s.cerveau.version)
    docs = [{'id': t['id'], 'titre': t['titre'], 'domaine': t['domaine'], 'nb': len(t['ids'])} for t in textes.values()]
    docs.sort(key=lambda d: (d['domaine'], d['titre'].lower()))
    return {'cerveau_version': s.cerveau.version, 'textes': docs, 'total_articles': len(s.cerveau.article)}


@router.get('texte')
def texte(request, doc: str):
    s = service()
    textes, _, _ = _index(s.cerveau.version)
    t = textes.get(doc)
    if not t:
        return JsonResponse({'erreur': 'texte inconnu'}, status=404)
    return {'id': t['id'], 'titre': t['titre'], 'domaine': t['domaine'],
            'articles': [_resume(s.cerveau.article[i]) for i in t['ids']],
            'sections': _sections(t['ids'], s.cerveau.article)}


@router.get('article')
def article(request, id: str):
    s = service()
    c = s.cerveau
    a = c.article.get(id)
    if not a:
        return JsonResponse({'erreur': 'article inconnu'}, status=404)
    textes, ordre, _ = _index(c.version)
    k, pos = ordre[id]
    ids = textes[k]['ids']
    voisin = lambda j: {'id': ids[j], 'reference': c.article[ids[j]]['reference']} if 0 <= j < len(ids) else None
    return {'id': a['id'], 'loi': a['loi'], 'reference': a['reference'], 'domaine': a.get('domaine', 'vbg'),
            'texte': a['texte'], 'explication': a.get('explication', ''), 'a_valider': bool(a.get('a_valider')),
            'doc': k, 'position': pos + 1, 'sur': len(ids), 'precedent': voisin(pos - 1), 'suivant': voisin(pos + 1)}


@router.get('recherche')
def recherche(request, q: str, domaine: str = '', doc: str = ''):
    """Mots exacts d'abord (« article 15 », « préavis »), puis proximité de sens."""
    q = q.strip()[:200]
    if len(q) < 2:
        return {'resultats': [], 'total': 0}
    s = service()
    c = s.cerveau
    textes, ordre, normes = _index(c.version)
    numero = re.search(r'\bart(?:icle)?\.?\s*(\d+(?:\.\d+)*)', q, re.I)
    mots = [m for m in _norm(q).split() if (len(m) > 2 or m.isdigit()) and m not in MOTS_VIDES]
    if numero:  # « article 15 » : on cherche le numéro, pas tous les textes qui contiennent « 15 »
        mots = [m for m in mots if m not in ('article', 'art', numero.group(1))]
    scores = {}
    for i, n in normes.items():
        a = c.article[i]
        if domaine and a.get('domaine', 'vbg') != domaine:
            continue
        if doc and ordre[i][0] != doc:
            continue
        pts = 0.0
        if mots:
            trouves = sum(1 for m in mots if m in n)
            if trouves == len(mots):
                pts += 2 + trouves
            elif len(mots) > 2 and trouves / len(mots) >= 0.6:
                pts += trouves / len(mots)
        if numero:
            if _norm(a['reference']).split()[-1:] == [numero.group(1)]:
                pts += 3 if not mots else 3 + pts
            else:
                pts = 0
        if pts:
            if mots:  # plus le mot revient et plus il est près du début de l'article, plus l'article parle du sujet
                pts += min(sum(n.count(m) for m in mots), 6) * 0.25
                debut = _norm(a['texte'][:160])
                if all(m in debut for m in mots):
                    pts += 1.5
                elif any(m in debut for m in mots):
                    pts += 0.5
            if i.startswith(('ci-code-', 'ohada-')):
                pts += 0.4
            scores[i] = pts
    if len(q.split()) >= 3 and not doc:  # question en langage courant : on ajoute la proximité de sens
        try:
            from apps.llm.explicatif import _classement
            for rang, i in enumerate(_classement(s.moteur, q, 10)):
                a = c.article.get(i)
                if a and (not domaine or a.get('domaine', 'vbg') == domaine):
                    scores[i] = scores.get(i, 0) + 1.5 - rang * 0.1
        except Exception:
            pass
    classes = sorted(scores, key=lambda i: -scores[i])
    vus, sortie = set(), []
    for i in classes:
        a = c.article[i]
        empreinte = _norm(a['texte'])[:300]
        if empreinte in vus:
            continue
        vus.add(empreinte)
        sortie.append({**_resume(a), 'apercu': _extrait(a['texte'], mots), 'loi': a['loi'], 'domaine': a.get('domaine', 'vbg')})
    return {'resultats': sortie[:MAX_RESULTATS], 'total': len(sortie), 'mots': mots}
