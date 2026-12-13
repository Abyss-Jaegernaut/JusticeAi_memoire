"""Construit la réponse au format commun (cerveau/schema_reponse.json) à
partir d'une fiche. Même logique que lib/rag/composeur.dart."""
from datetime import datetime, timezone

INTRO = {
    'moi': "D'après ce que vous décrivez :",
    'proche': "D'après les faits rapportés pour votre proche :",
}
HORS_CHAMP = (
    "Je n'ai pas trouvé de texte assez proche de votre question et je préfère ne pas conclure. "
    "Un avocat, un juriste ou la maison de justice la plus proche pourra examiner votre cas. "
    "En cas de violences, le 1308 peut vous écouter ; pour un enfant, le 116.")
A_VERIFIER = (
    "Je n'ai pas reconnu votre situation avec certitude. Les textes ci-dessous "
    "peuvent s'en rapprocher : ils sont à vérifier avec un professionnel.")
CONFIRMER = {
    'reconnue': 'Est-ce bien votre situation ?',
    'a_confirmer': "Est-ce l'une de ces situations ?",
}
ACCUEIL_SUITE = (
    " Posez votre question avec vos mots : travail, terrain, affaires, famille, violences. "
    "En cas de danger immédiat, appelez la police ou le 1308.")
ACCUEIL = "Bonjour." + ACCUEIL_SUITE
SERVICES_PAR_DEFAUT = []


def reponse_vide(cerveau, statut, source='hors_ligne'):
    return {
        'statut': statut,
        'confirmee': False,
        'situation_id': None,
        'situations_proposees': [],
        'articles': [],
        'explication': '',
        'questions': [],
        'demarches': [],
        'pieces': [],
        'services': list(SERVICES_PAR_DEFAUT),
        'a_verifier': [],
        'source': source,
        'ia_utilisee': False,
        'cerveau_version': cerveau.version,
    }


def proposer(cerveau, statut, ids):
    """Avant confirmation : on propose, on ne conclut pas."""
    r = reponse_vide(cerveau, statut)
    r['situations_proposees'] = [{'id': i, 'titre': cerveau.fiche[i]['titre']} for i in ids]
    r['situation_id'] = ids[0] if statut == 'reconnue' else None
    r['explication'] = CONFIRMER[statut]
    r['danger_possible'] = any(cerveau.fiche[i]['danger_possible'] for i in ids)
    return r


def hors_champ(cerveau, articles_proches):
    r = reponse_vide(cerveau, 'hors_champ')
    r['explication'] = A_VERIFIER if articles_proches else HORS_CHAMP
    r['a_verifier'] = list(articles_proches)
    return r


def heure_locale():
    return datetime.now(timezone.utc).hour  # la Côte d'Ivoire est à l'heure UTC


def accueil(cerveau, texte=''):
    """Répond à « bonjour », « merci », « d'accord »… : on ne salue que si la personne a salué, selon l'heure ou ses mots."""
    t = texte.lower()
    if 'merci' in t:
        phrase = "Avec plaisir. Si vous avez une autre question, posez-la avec vos mots."
    else:
        if 'bonsoir' in t:
            salut = 'Bonsoir'
        elif 'bonjour' in t:
            salut = 'Bonjour'
        elif any(m in t for m in ('salut', 'coucou', 'hello', 'hey')):
            salut = 'Bonjour' if 5 <= heure_locale() < 18 else 'Bonsoir'
        else:
            salut = ''
        phrase = (salut + '.' if salut else "D'accord.") + ACCUEIL_SUITE
    r = reponse_vide(cerveau, 'hors_champ')
    r['explication'] = phrase
    return r


def composer(cerveau, fiche_id, pour='moi', reponses=None):
    """Réponse complète d'une situation confirmée par la personne."""
    fiche = cerveau.fiche[fiche_id]
    reponses = reponses or {}
    ajoutes, notes = [], []
    for question in fiche['questions']:
        effet = question.get('effets', {}).get(reponses.get(question['id']))
        if effet:
            ajoutes.extend(effet.get('ajouter', []))
            if effet.get('note'):
                notes.append(effet['note'])
    ids = list(dict.fromkeys(fiche['articles_principaux'] + ajoutes + fiche['articles_secondaires']))

    r = reponse_vide(cerveau, 'reconnue')
    r['confirmee'] = True
    r['situation_id'] = fiche_id
    r['articles'] = [{'id': i, 'pourquoi': ''} for i in ids]
    r['explication'] = '\n\n'.join(['%s %s' % (INTRO.get(pour, INTRO['moi']), fiche['reponse'])] + notes)
    r['questions'] = [{'id': q['id'], 'texte': q['texte'], 'choix': q['choix']}
                      for q in fiche['questions'] if q['id'] not in reponses]
    r['demarches'] = list(fiche['demarches'])
    r['pieces'] = list(fiche['pieces'])
    r['services'] = list(fiche['services'])
    r['a_valider'] = fiche['relecture']['statut'] != 'relue'
    r['danger_possible'] = fiche['danger_possible']
    return r

TEXTES_PROCHES = (
    "Voici les textes de loi qui se rapprochent le plus de votre question. "
    "Je ne conclus pas sur votre cas : lisez-les, puis faites-les vérifier par un avocat, "
    "un juriste ou la maison de justice la plus proche.")


def textes_proches(cerveau, domaine, articles):
    """Question de travail, de foncier ou d'affaires : des textes à lire, sans conclure."""
    r = reponse_vide(cerveau, 'hors_champ')
    r['explication'] = TEXTES_PROCHES
    r['a_verifier'] = list(articles)
    r['domaine'] = domaine
    r['a_valider'] = True
    return r
