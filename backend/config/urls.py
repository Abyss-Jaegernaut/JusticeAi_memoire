from django.conf import settings
from django.core.exceptions import RequestDataTooBig
from django.http import JsonResponse
from django.urls import path

from ninja import NinjaAPI

from apps.api.routes import router

# La documentation interactive n'est ouverte qu'en développement.
api = NinjaAPI(title='Mon juriste', version='1', docs_url='/docs' if settings.DEBUG else None,
               openapi_url='/openapi.json' if settings.DEBUG else None)
api.add_router('', router)


@api.exception_handler(RequestDataTooBig)
def corps_trop_gros(request, exc):
    # Au-delà de la taille permise (DATA_UPLOAD_MAX_MEMORY_SIZE), on refuse proprement au lieu d'une erreur 500.
    return JsonResponse({'erreur': 'texte vide ou trop long'}, status=413)

urlpatterns = [path('api/v1/', api.urls)]
