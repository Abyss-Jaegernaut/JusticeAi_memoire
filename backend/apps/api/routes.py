"""Routes : état du serveur, analyse, détails (texte des articles et noms des
services cités dans une réponse). Aucune route pour des documents, des photos, du son
ou un historique."""
from django.conf import settings
from django.http import JsonResponse
from ninja import Router

from apps.llm.analyse import enrichir

from .bibliotheque import router as routes_bibliotheque
from .protections import appel_autorise, masquage_secours
from .schemas import DemandeDetails, Requete
from .services import service

router = Router()
router.add_router('/bibliotheque', routes_bibliotheque)


def erreur(code, message):
    return JsonResponse({'erreur': message}, status=code)


@router.get('sante')
def sante(request):
    s = service()
    return {'etat': 'ok', 'cerveau_version': s.cerveau.version, 'corpus_version': s.cerveau.corpus_version,
            'modele_de_sens': s.moteur.encodeur is not None, 'ia': bool(s.ia),
            'live': bool(getattr(settings, 'LIVE_ACTIF', False)),
            'modele': settings.IA_MODELE if s.ia and settings.IA_FOURNISSEUR in ('gemini', 'openai_compatible') else '',
            'secours': settings.IA_SECOURS_MODELE if s.ia and settings.IA_SECOURS_FOURNISSEUR != 'aucun' else '',
            'articles': len(s.cerveau.article)}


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


MAX_DETAILS = 20


@router.post('details')
def details(request, demande: DemandeDetails):
    """Texte de loi et explication des articles cités, noms des services : la réponse de
    /analyser ne porte que des identifiants. Ne reçoit rien de ce que la personne a écrit."""
    if not appel_autorise(request):
        return erreur(429, 'trop d\'appels, réessayez dans une minute')
    if len(demande.articles) > MAX_DETAILS or len(demande.services) > MAX_DETAILS:
        return erreur(413, 'trop d\'identifiants demandés')
    c = service().cerveau
    if demande.cerveau_version != c.version:
        return erreur(409, 'version du cerveau différente')
    articles = [{'id': a['id'], 'loi': a['loi'], 'reference': a['reference'], 'texte': a['texte'],
                 'explication': a['explication'], 'a_valider': a['a_valider']}
                for a in (c.article.get(i) for i in demande.articles) if a]
    services = [{'id': i, 'nom': c.services[i]['nom'], 'numero': c.services[i].get('numero')}
                for i in demande.services if i in c.services]
    return {'articles': articles, 'services': services}