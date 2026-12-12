"""Deux routes seulement : état du serveur et analyse. Aucune route pour des
documents, des photos, du son ou un historique."""
from django.conf import settings
from django.http import JsonResponse
from ninja import Router

from apps.llm.analyse import enrichir

from .protections import appel_autorise, masquage_secours
from .schemas import Requete
from .services import service

router = Router()


def erreur(code, message):
    return JsonResponse({'erreur': message}, status=code)


@router.get('sante')
def sante(request):
    s = service()
    return {'etat': 'ok', 'cerveau_version': s.cerveau.version, 'corpus_version': s.cerveau.corpus_version,
            'modele_de_sens': s.moteur.encodeur is not None, 'ia': bool(s.ia)}


@router.post('analyser')
def analyser(request, requete: Requete):
    if not appel_autorise(request):
        return erreur(429, 'trop d\'appels, réessayez dans une minute')
    texte = requete.texte.strip()
    if not texte or len(texte) > settings.TAILLE_MAX_TEXTE or len(requete.contexte.reponses) > 10:
        return erreur(413, 'texte vide ou trop long')
    s = service()
    if requete.cerveau_version != s.cerveau.version:
        return erreur(409, 'version du cerveau différente')

    texte = masquage_secours(texte)
    contexte = requete.contexte
    base = s.moteur.analyser(texte, pour=requete.pour, situation_id=contexte.situation_id,
                             reponses=contexte.reponses, refus=contexte.refus)
    base['source'] = 'en_ligne'
    if s.ia is None or s.cerveau.regles.est_politesse(texte):
        return base
    return enrichir(s, texte, requete.pour, contexte, base)
