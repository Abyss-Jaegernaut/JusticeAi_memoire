"""Contrôle de la réponse de l'IA : tout ce qui dépasse ce qu'on lui a
fourni est refusé."""
from apps.rag.controle import valider_texte

STATUTS = {'reconnue', 'a_confirmer', 'hors_champ'}


def valider_reponse_ia(sortie, articles_permis, fiches_permises, recit, fiche=None):
    """Rend (accepté, raisons). `articles_permis` : {id: article}."""
    if not isinstance(sortie, dict) or sortie.get('statut') not in STATUTS:
        return False, ['format invalide']
    situations, cites, explication = sortie.get('situations'), sortie.get('articles'), sortie.get('explication')
    if (not isinstance(situations, list) or not isinstance(cites, list) or not isinstance(explication, str)
            or not all(isinstance(a, dict) and isinstance(a.get('id'), str)
                       and isinstance(a.get('pourquoi'), str) for a in cites)):
        return False, ['format invalide']
    if any(a['id'] not in articles_permis for a in cites):
        return False, ['article non fourni']
    if any(s not in fiches_permises for s in situations):
        return False, ['situation non fournie']

    utilises = [articles_permis[a['id']] for a in cites]
    fiche_texte = ''
    if fiche:
        fiche_texte = fiche['reponse'] + ' ' + ' '.join(
            e.get('note', '') for q in fiche['questions'] for e in q['effets'].values())
    ok, raisons = valider_texte(explication, utilises, recit=recit, fiche_texte=fiche_texte,
                                mots_max=90 if fiche else 160)
    if not ok:
        return False, raisons
    for a in cites:
        # Une justification douteuse est effacée sans refuser toute la réponse.
        if a['pourquoi'] and not valider_texte(a['pourquoi'], [articles_permis[a['id']]], recit=recit,
                                               mots_max=60)[0]:
            a['pourquoi'] = ''
    return True, []
