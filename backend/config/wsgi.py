import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
application = get_wsgi_application()

# Le cerveau est chargé au démarrage : une erreur se voit tout de suite.
from apps.api.services import service  # noqa: E402

service()

# Recherche et voix locale se préparent en arrière-plan pendant que le serveur démarre.
import threading  # noqa: E402

from apps.api.services import prechauffer  # noqa: E402

threading.Thread(target=prechauffer, daemon=True).start()
