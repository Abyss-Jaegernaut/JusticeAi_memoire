"""Réglages Django de Mon juriste : API sans état.

Aucune base de données, aucun compte, aucune session, aucun texte reçu dans
les journaux. Toute la configuration vient de backend/.env (voir .env.exemple).
"""
import os
import sys
from pathlib import Path

from django.core.management.utils import get_random_secret_key
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
# Les tests ne lisent jamais .env : aucune vraie clé, aucun appel réseau.
if sys.argv[1:2] != ['test']:
    load_dotenv(BASE_DIR / '.env')


def _liste(nom, defaut=''):
    return [x.strip() for x in os.environ.get(nom, defaut).split(',') if x.strip()]


DEBUG = os.environ.get('DJANGO_DEBUG', '0') == '1'
# Rien n'est signé (pas de session) : une clé éphémère suffit si elle manque.
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY') or get_random_secret_key()
ALLOWED_HOSTS = _liste('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1')

INSTALLED_APPS = []
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.middleware.common.CommonMiddleware',
    'apps.api.protections.JournalSansContenu',
    'apps.api.protections.CorsDeDeveloppement',
]
ROOT_URLCONF = 'config.urls'
WSGI_APPLICATION = 'config.wsgi.application'
DATABASES = {}
TEMPLATES = []
USE_I18N = False
TIME_ZONE = 'Africa/Abidjan'
APPEND_SLASH = False
DATA_UPLOAD_MAX_MEMORY_SIZE = 96 * 1024
TAILLE_MAX_DOCUMENT = int(os.environ.get('TAILLE_MAX_DOCUMENT', '12000'))

CACHES = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {'console': {'class': 'logging.StreamHandler'}},
    'loggers': {
        'monjuriste': {'handlers': ['console'], 'level': 'INFO', 'propagate': False},
        'django.request': {'handlers': ['console'], 'level': 'ERROR', 'propagate': False},
    },
}

# ---------------------------------------------------------------- Mon juriste
CERVEAU_DOSSIER = Path(os.environ.get('CERVEAU_DOSSIER') or BASE_DIR.parent / 'cerveau' / 'build')
MODELE_DE_SENS = os.environ.get('MODELE_DE_SENS', '1') == '1'

IA_FOURNISSEUR = os.environ.get('IA_FOURNISSEUR', 'aucun')   # aucun | factice | gemini | openai_compatible
IA_MODELE = os.environ.get('IA_MODELE', 'gemini-3.5-flash-lite')
IA_CLE = os.environ.get('IA_CLE', '')                         # plusieurs clés : a,b,c
IA_URL = os.environ.get('IA_URL', '')                         # openai_compatible seulement
IA_DELAI_S = float(os.environ.get('IA_DELAI_S', '8'))          # délai total
IA_SECOURS_FOURNISSEUR = os.environ.get('IA_SECOURS_FOURNISSEUR', 'aucun')
IA_SECOURS_MODELE = os.environ.get('IA_SECOURS_MODELE', '')
IA_SECOURS_CLE = os.environ.get('IA_SECOURS_CLE', '')
IA_SECOURS_URL = os.environ.get('IA_SECOURS_URL', '')

# Voix (dictée et lecture à voix haute) : mêmes clés Gemini que l'IA, sauf VOIX_CLE.
VOIX_CLE = os.environ.get('VOIX_CLE', '')
VOIX_MODELE_STT = os.environ.get('VOIX_MODELE_STT') or IA_MODELE
VOIX_MODELE_TTS = os.environ.get('VOIX_MODELE_TTS', 'gemini-3.8-flash-tts')
VOIX_VOIX = os.environ.get('VOIX_VOIX', 'Kore')
VOIX_DELAI_S = float(os.environ.get('VOIX_DELAI_S', '25'))
VOIX_MAX_SECONDES = int(os.environ.get('VOIX_MAX_SECONDES', '60'))
VOIX_LIMITE_PAR_JOUR = int(os.environ.get('VOIX_LIMITE_PAR_JOUR', '300'))
VOIX_PIPER_MODELE = os.environ.get('VOIX_PIPER_MODELE', '')  # voix locale (Piper), prise quand Gemini est indisponible : chemin du fichier .onnx
VOIX_CACHE_DIR = os.environ.get('VOIX_CACHE_DIR', str(BASE_DIR / 'cache' / 'voix'))  # lectures déjà faites, gardées sur le disque

TAILLE_MAX_TEXTE = int(os.environ.get('TAILLE_MAX_TEXTE', '2000'))
LIMITE_PAR_MINUTE = int(os.environ.get('LIMITE_PAR_MINUTE', '20'))
# Adresses des proxys dont on accepte X-Forwarded-For.
PROXYS_DE_CONFIANCE = _liste('PROXYS_DE_CONFIANCE')
