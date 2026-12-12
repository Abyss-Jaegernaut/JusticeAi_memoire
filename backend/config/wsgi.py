import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
application = get_wsgi_application()

# Le cerveau est chargé au démarrage : une erreur se voit tout de suite.
from apps.api.services import service  # noqa: E402

service()
