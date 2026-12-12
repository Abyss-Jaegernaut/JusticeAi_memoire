# Back-end Mon juriste (Django)

API sans état : aucune base de données, aucun compte, aucun texte gardé ou
journalisé. Plan complet : `docs/PLAN_RAG_DJANGO.md`.

```bash
cd backend
pip install -r requirements/base.txt
cp .env.exemple .env          # puis compléter
python manage.py test tests   # tests, sans réseau
python manage.py runserver    # http://127.0.0.1:8000/api/v1/sante
```

Le cerveau (`../cerveau/build/`) est fabriqué par `python tools/construire_cerveau.py`
et partagé avec l'application.

| Route | Rôle |
|---|---|
| `GET /api/v1/sante` | état, versions, présence du modèle de sens et de l'IA |
| `POST /api/v1/analyser` | texte **déjà masqué** → réponse au format `cerveau/schema_reponse.json` |

**Sans clé** : `IA_FOURNISSEUR=aucun` (même réponse que hors ligne) ou
`factice` (simule le parcours en ligne). **Avec une clé** : `gemini` ou
`openai_compatible`. La clé reste dans `backend/.env`, jamais dans le dépôt.

**Plusieurs clés et secours :** `IA_CLE=cle1,cle2` (la suivante prend le
relais), puis `IA_SECOURS_*` (par exemple OpenRouter), le tout dans
`IA_DELAI_S`. Essayé avec `gemini-3.5-flash-lite` (« gemini-flash-latest »
refuse le réglage de réponse rapide).

**Essais dans un navigateur :** `DJANGO_DEBUG=1 python manage.py runserver 127.0.0.1:8765`,
puis `flutter build web --dart-define=MJ_API_URL=http://127.0.0.1:8765` et
servir `build/web` (CORS autorisé en mode DEBUG seulement, pour ce même PC).
Vider le cache du navigateur après chaque reconstruction.

**Pour tester avec le téléphone** branché en USB : `adb reverse tcp:8000 tcp:8000`,
puis construire l'application avec l'adresse du serveur (sans elle, elle reste
hors ligne) :

```bash
flutter build apk --release --split-per-abi --target-platform android-arm64 \
  --dart-define=MJ_API_URL=http://127.0.0.1:8000
```

En dehors de `127.0.0.1`, l'application n'accepte que le HTTPS. Dans
l'application, il faut aussi activer le mode en ligne et donner son accord.

## Organisation

| Dossier | Role |
|---|---|
| config/ | reglages Django, URL, WSGI |
| pps/api/ | routes (/api/v1/sante, /api/v1/analyser), protections, service |
| pps/rag/ | moteur de recherche : mots, sens, controle des citations, composition |
| pps/llm/ | fournisseurs d'IA interchangeables, consignes, validation de la sortie |
| 	ests/ | tests sans reseau |
| equirements/ | ase.txt (API), oice.txt (voix, environnement separe) |
