"""Cerveau, moteur et IA, chargés une seule fois."""
import functools
import logging

from django.conf import settings

from apps.llm.fournisseur import creer_chaine
from apps.rag.cerveau import Cerveau, EncodeurSens
from apps.rag.moteur import Moteur

journal = logging.getLogger('monjuriste')


class Service:
    def __init__(self, cerveau, moteur, ia):
        self.cerveau = cerveau
        self.moteur = moteur
        self.ia = ia


@functools.lru_cache(maxsize=1)
def service():
    cerveau = Cerveau(settings.CERVEAU_DOSSIER)
    encodeur = None
    if settings.MODELE_DE_SENS:
        try:
            encodeur = EncodeurSens(settings.CERVEAU_DOSSIER)
        except Exception as e:  # le serveur continue avec les mots seuls
            journal.warning('modèle de sens indisponible : %s', type(e).__name__)
    ia = creer_chaine(
        (settings.IA_FOURNISSEUR, settings.IA_MODELE, settings.IA_CLE, settings.IA_URL),
        (settings.IA_SECOURS_FOURNISSEUR, settings.IA_SECOURS_MODELE, settings.IA_SECOURS_CLE,
         settings.IA_SECOURS_URL),
        settings.IA_DELAI_S)
    journal.info('cerveau %s, sens %s, ia %s', cerveau.version, bool(encodeur), ia.nom if ia else 'aucune')
    return Service(cerveau, Moteur(cerveau, encodeur), ia)


def prechauffer():
    """Premier passage à vide (recherche, voix locale) : la première question ne paie pas le chargement des modèles."""
    try:
        s = service()
        s.moteur.analyser('licenciement abusif préavis indemnités', pour='moi', situation_id=None, reponses={}, refus=False)
        if getattr(settings, 'VOIX_PIPER_MODELE', ''):
            from . import voix
            voix._piper('Bonjour.')
    except Exception as e:  # le préchauffage n'est qu'une aide
        journal.info('préchauffage ignoré : %s', type(e).__name__)
