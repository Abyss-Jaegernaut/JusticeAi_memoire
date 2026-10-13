# JusticeAi

Assistant d'information juridique pour le droit ivoirien et OHADA. Il retrouve les articles de loi qui répondent à une question en langage courant, répond en les citant, s'abstient quand les sources ne suffisent pas, et comprend et parle le dioula (puis le baoulé et l'agni).

Projet de mémoire de Licence Génie Logiciel, IIT, 2026-2027. Refonte complète de JusticeGuide AI, reprise de zéro avec une base mesurée.

## État du projet

Phase 1, cadrage. Le cahier des charges, le planning et les diagrammes UML sont validés ou en cours de validation. Le code n'a pas commencé.

## Pile technique prévue

- Back-end : Django, PostgreSQL
- Recherche : ChromaDB, Sentence-Transformers, BM25, fusion RRF, reclasseur cross-encoder
- Modèle de langage : Muse Glimmer par API (OpenRouter), modèle local (Ollama) puis DeepSeek en secours
- Voix : modèles ouverts de reconnaissance vocale, traduction dioula vers français, synthèse vocale dioula
- Interface : application web séparée publiée sur Vercel, style verre liquide et vidéo de fond repris de l'ancien projet

## Structure

| Dossier | Contenu |
|---|---|
| `backend/` | Application Django (à créer) |
| `frontend/` | Interface web (à créer) |
| `corpus/` | Registre des sources officielles : `sources.csv` |
| `data/` | Données locales, ignorées par Git |
| `voice/` | Règles et métadonnées des données vocales ; aucun audio dans le dépôt |
| `docs/` | Documentation et diagrammes UML (`docs/uml`) |
| `scripts/`, `tests/` | Outils et tests |

## Règles du dépôt

1. Aucun secret dans le dépôt : tout passe par `.env` (modèle : `.env.example`).
2. Chaque texte de loi du corpus est enregistré dans `corpus/sources.csv` avec sa source, sa date, sa version et ses conditions de réutilisation.
3. Aucun enregistrement audio dans le dépôt. Les locuteurs donnent leur consentement écrit.
4. Les mesures de qualité (Recall@K, MRR, abstention, taux d'erreur vocal) sont rejouables par script.

## Démarrer (base de données)

    copy .env.example .env      # puis remplir les valeurs
    docker compose up -d db

## Documents de référence

Cahier des charges, planning et audit de l'ancien prototype : voir les documents partagés par l'auteur. Les sources PlantUML des diagrammes sont dans `docs/uml`.