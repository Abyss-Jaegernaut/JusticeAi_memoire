"""Construit la réponse au format commun (cerveau/schema_reponse.json) à
partir d'une fiche. Même logique que lib/rag/composeur.dart."""

INTRO = {
    'moi': "D'après ce que vous décrivez :",
    'proche': "D'après les faits rapportés pour votre proche :",
}
HORS_CHAMP = (
    "Je n'ai pas trouvé de situation que je reconnais avec assez de certitude. "
    "Je préfère ne pas conclure. Le 1308 peut vous écouter et vous orienter ; "
    "pour un enfant, le 116. Un professionnel pourra examiner votre cas.")
A_VERIFIER = (
    "Je n'ai pas reconnu votre situation avec certitude. Les textes ci-dessous "
    "peuvent s'en rapprocher : ils sont à vérifier avec un professionnel.")
CONFIRMER = {
    'reconnue': 'Est-ce bien votre situation ?',
    'a_confirmer': "Est-ce l'une de ces situations ?",
}
ACCUEIL = (
    'Bonjour. Racontez-moi ce qui se passe, avec vos mots : pour vous ou pour un proche. '
    'En cas de danger immédiat, appelez la police ou le 1308.')
SERVICES_PAR_DEFAUT = ['1308', '116']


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


def accueil(cerveau):
    r = reponse_vide(cerveau, 'hors_champ')
    r['explication'] = ACCUEIL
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
