"""Limite d'appels, second masquage et journal sans contenu."""
import logging
import re
import time

from django.conf import settings
from django.core.cache import cache
from django.http import HttpResponse

journal = logging.getLogger('monjuriste')

TELEPHONE = re.compile(r'(?<![\w])(?:\+|00)?(?:225[\s.-]?)?\d{2}(?:[\s.-]?\d{2}){3,4}(?!\d)')
COURRIEL = re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+')


def masquage_secours(texte):
    """L'application masque déjà ; ceci retire les numéros et courriels qui
    auraient échappé, avant tout envoi à l'IA."""
    return TELEPHONE.sub('[NUMÉRO MASQUÉ]', COURRIEL.sub('[EMAIL MASQUÉ]', texte))


def adresse(request):
    directe = request.META.get('REMOTE_ADDR', '?')
    if directe in settings.PROXYS_DE_CONFIANCE:
        suite = request.META.get('HTTP_X_FORWARDED_FOR', '')
        if suite:
            return suite.split(',')[-1].strip()
    return directe


def appel_autorise(request):
    """Fenêtre d'une minute par adresse. Avec plusieurs processus, utiliser un
    cache partagé, sinon chaque processus compte à part."""
    cle = 'appels:%s:%d' % (adresse(request), int(time.time() // 60))
    cache.add(cle, 0, 120)
    return cache.incr(cle) <= settings.LIMITE_PAR_MINUTE


class CorsDeDeveloppement:
    """Pour les essais dans un navigateur (`flutter run -d chrome`) : en mode
    DEBUG seulement, et pour une page servie par ce même ordinateur. En
    production, aucun navigateur n'est autorisé."""

    LOCAL = re.compile(r'^http://(localhost|127\.0\.0\.1):\d+$')

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        origine = request.META.get('HTTP_ORIGIN', '')
        if not (settings.DEBUG and self.LOCAL.match(origine)):
            return self.get_response(request)
        response = HttpResponse(status=204) if request.method == 'OPTIONS' else self.get_response(request)
        response['Access-Control-Allow-Origin'] = origine
        response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'content-type'
        response['Vary'] = 'Origin'
        return response


class JournalSansContenu:
    """Méthode, chemin, code et durée. Jamais le corps ni l'adresse."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        debut = time.monotonic()
        response = self.get_response(request)
        journal.info('%s %s %s %.0f ms', request.method, request.path, response.status_code,
                     (time.monotonic() - debut) * 1000)
        response['Cache-Control'] = 'no-store'
        return response
