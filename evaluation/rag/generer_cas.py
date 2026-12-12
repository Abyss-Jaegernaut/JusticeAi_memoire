"""Fait écrire des récits INVENTÉS par une IA (un autre auteur que celui des
fiches) pour mesurer le moteur sur des phrases qu'il n'a jamais vues.

    python evaluation/rag/generer_cas.py      # lit les clés de backend/.env

Écrit deux jeux : `cas_ia_reglage.json` (peut servir au réglage) et
`cas_ia_test.json` (mesure finale : ne JAMAIS régler dessus). Ce ne sont pas
des phrases de vraies personnes : un jeu écrit par l'équipe reste nécessaire.
"""
import json
import time
import urllib.error
import urllib.request
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[1]
MODELE = 'gemini-3.5-flash'
PAR_FICHE = 24

HORS_PERIMETRE = [
    "héritage et partage des biens après un décès, sans que personne soit mis dehors",
    "salaire impayé ou licenciement par un employeur",
    "harcèlement sexuel ou moral au travail ou à l'école",
    "photos intimes diffusées ou chantage en ligne par un inconnu",
    "vol, escroquerie, arnaque au mobile money",
    "problème de terrain ou de loyer avec un propriétaire qui n'est pas de la famille",
    "papiers : passeport, carte d'identité, acte de naissance, nationalité",
    "dette entre amis ou voisins",
    "accident de la route, santé, assurance",
    "procédure de divorce ou garde d'enfants, sans violence ni argent",
    "questions sans rapport avec le droit : cuisine, sport, météo, école, téléphone",
    "messages vagues ou salutations : « aidez-moi », « j'ai un problème », « bonsoir »",
]


def cles():
    for ligne in (RACINE / 'backend' / '.env').read_text(encoding='utf-8').split('\n'):
        if ligne.startswith('IA_CLE='):
            return [c.strip() for c in ligne[7:].split(',') if c.strip()]
    raise SystemExit('IA_CLE absente de backend/.env')


def demander(consigne, schema):
    erreur = None
    for tentative in range(6):
        cle = CLES[tentative % len(CLES)]
        corps = {'model': MODELE, 'input': consigne, 'store': False,
                 'response_format': {'type': 'text', 'mime_type': 'application/json', 'schema': schema},
                 'generation_config': {'max_output_tokens': 8000, 'thinking_level': 'low'}}
        requete = urllib.request.Request(
            'https://generativelanguage.googleapis.com/v1beta/interactions', data=json.dumps(corps).encode(),
            headers={'Content-Type': 'application/json', 'x-goog-api-key': cle, 'Api-Revision': '2026-05-20'})
        try:
            with urllib.request.urlopen(requete, timeout=120) as r:
                reponse = json.loads(r.read())
            texte = ''.join(c.get('text', '') for s in reponse.get('steps', []) if s.get('type') == 'model_output'
                            for c in s.get('content', []) if c.get('type') == 'text')
            return json.loads(texte)
        except (urllib.error.URLError, ValueError, TimeoutError) as e:
            erreur = e
            time.sleep(3 * (tentative + 1))
    raise SystemExit('génération impossible : %s' % erreur)


SCHEMA = {'type': 'object', 'required': ['recits'],
          'properties': {'recits': {'type': 'array', 'items': {'type': 'string'}}}}

STYLE = (
    "Écris-les comme de vraies personnes de Côte d'Ivoire qui tapent vite sur leur téléphone : "
    "français parlé et d'Abidjan, parfois des fautes, sans accents, des abréviations (slt, bcp, stp, pk, g), "
    "des messages très courts (3 à 6 mots) et d'autres de 2 à 3 phrases. Environ un tiers parlent d'un proche "
    "(« ma voisine », « ma sœur »). Varie beaucoup les mots : évite de répéter les mêmes tournures et "
    "n'utilise pas toujours le mot juridique du sujet. Aucun nom de vraie personne, aucun numéro de téléphone."
)


def main():
    fiches = [json.loads(f.read_text(encoding='utf-8'))
              for f in sorted((RACINE / 'cerveau/sources/fiches').glob('*.json'))]
    cas = []
    for f in fiches:
        recits = demander(
            "Écris %d récits INVENTÉS qui relèvent clairement de ce sujet.\nSujet : %s\nIl s'agit de : %s\n"
            "Ce n'est PAS : %s\n%s" % (PAR_FICHE, f['titre'], f['cadre']['quand'], f['cadre']['pas_quand'], STYLE),
            SCHEMA)['recits'][:PAR_FICHE]
        cas += [{'texte': t.strip(), 'situation': f['id']} for t in recits if t.strip()]
        print(f['id'], len(recits))
    for sujet in HORS_PERIMETRE:
        recits = demander("Écris 10 messages INVENTÉS sur ce sujet seulement : %s. Aucun ne doit parler de violences "
                          "dans le couple ou la famille, de violences sexuelles, d'enfant maltraité, de mariage forcé, "
                          "d'excision, de personne chassée de chez elle ou de pension impayée.\n%s" % (sujet, STYLE),
                          SCHEMA)['recits'][:10]
        cas += [{'texte': t.strip(), 'situation': None, 'sujet': sujet} for t in recits if t.strip()]
        print('hors périmètre :', sujet[:40], len(recits))
    # Un récit sur deux pour le réglage, l'autre mis de côté.
    note = 'Récits inventés par %s le 30/11/2026. %s'
    for nom, partie, usage in (('cas_ia_reglage.json', cas[0::2], 'Peut servir au réglage.'),
                               ('cas_ia_test.json', cas[1::2], 'Mesure finale : ne jamais régler dessus.')):
        (ICI / nom).write_text(json.dumps({'note': note % (MODELE, usage), 'cas': partie}, ensure_ascii=False,
                                          indent=1) + '\n', encoding='utf-8', newline='\n')
        print(nom, len(partie))


if __name__ == '__main__':
    CLES = cles()
    main()
