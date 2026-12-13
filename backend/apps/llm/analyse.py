"""Enrichit la réponse du moteur avec l'IA, puis la contrôle. En cas de
problème, la réponse du moteur est rendue telle quelle : la personne ne voit
jamais d'erreur."""
import logging

from apps.rag import composeur

from .consignes import CONSIGNES, SCHEMA, rediger_demande
from .direct import repondre_direct
from .domaine import enrichir_domaine
from .explicatif import repondre
from .fournisseur import ErreurIA
from .validation import valider_reponse_ia

journal = logging.getLogger('monjuriste')


def enrichir(service, texte, pour, contexte, base, historique=(), vocal=False):
    # La personne n'a pas confirmé de fiche : l'assistant répond directement, en s'appuyant sur les articles retrouvés.
    if not contexte.situation_id and not contexte.refus:
        r = repondre_direct(service, texte, pour, base, historique, vocal)
        if r is not None:
            return r
    # Sans fiche relue : l'IA explique ce que disent les textes, chaque point renvoyant a son article.
    if base['statut'] == 'hors_champ' and not contexte.situation_id:
        r = repondre(service, texte, pour, base)
        if r is not None:
            return r
        if base.get('domaine') and base.get('a_verifier'):
            return enrichir_domaine(service, texte, pour, base)
        return base
    cerveau = service.cerveau
    candidats_articles, candidats_fiches = service.moteur.candidats(texte)
    fiche = cerveau.fiche.get(contexte.situation_id) if base['confirmee'] else None

    ids_articles = list(candidats_articles)
    if fiche:
        ids_articles = [a['id'] for a in base['articles']] + ids_articles
    elif not contexte.refus:
        for f in candidats_fiches:
            ids_articles += cerveau.fiche[f]['articles_principaux']
    permis = {i: cerveau.article[i] for i in dict.fromkeys(ids_articles)}
    fiches_permises = [] if (fiche or contexte.refus) else candidats_fiches

    demande = rediger_demande(
        texte, pour, [cerveau.fiche[f] for f in fiches_permises], list(permis.values()), fiche, contexte.reponses)
    try:
        sortie = service.ia.analyser(CONSIGNES, demande, SCHEMA)
    except ErreurIA as e:
        journal.warning('ia indisponible : %s', e)
        return base
    except Exception as e:  # une panne de l'IA ne doit jamais devenir une erreur
        journal.warning('ia en erreur : %s', type(e).__name__)
        return base

    ok, raisons = valider_reponse_ia(sortie, permis, set(fiches_permises) | ({fiche['id']} if fiche else set()),
                                     texte, fiche)
    if not ok:
        journal.warning('réponse de l\'ia refusée : %s', '; '.join(raisons))
        return base

    if fiche:
        return _fusionner_confirmee(base, sortie)
    if contexte.refus or sortie['statut'] == 'hors_champ' or not sortie['situations']:
        return _sans_fiche(cerveau, base, sortie)
    statut = 'a_confirmer' if len(sortie['situations']) > 1 else 'reconnue'
    r = composeur.proposer(cerveau, statut, sortie['situations'][:3])
    r['source'], r['ia_utilisee'] = 'en_ligne', True
    return r


def _fusionner_confirmee(base, sortie):
    """La réponse relue de la fiche reste entière ; l'IA ajoute « pour votre
    cas ». Les articles de la fiche restent tous, dans l'ordre proposé."""
    pourquoi = {a['id']: a['pourquoi'] for a in sortie['articles']}
    articles = [{'id': i, 'pourquoi': pourquoi[i]} for i in pourquoi]
    articles += [a for a in base['articles'] if a['id'] not in pourquoi]
    return {**base, 'articles': articles, 'pour_votre_cas': sortie['explication'].strip(), 'ia_utilisee': True}


def _sans_fiche(cerveau, base, sortie):
    """Sans fiche relue, on ne montre pas le texte libre de l'IA : seulement
    les articles qu'elle juge proches, « à vérifier »."""
    proches = [a['id'] for a in sortie['articles']][:3] or base['a_verifier']
    r = composeur.hors_champ(cerveau, proches)
    # L'avis « aucune fiche ne convient » compte aussi, même sans article.
    r['source'], r['ia_utilisee'] = 'en_ligne', True
    r['articles'] = [a for a in sortie['articles'] if a['id'] in proches]
    return r
