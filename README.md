# JusticeAi

Assistant d'information juridique pour le droit ivoirien et OHADA. Il retrouve les articles de loi qui répondent à une question en langage courant, répond en les citant, s'abstient quand les sources ne suffisent pas, et comprend et parle le dioula (puis le baoulé et l'agni).

Projet de mémoire de Licence Génie Logiciel, IIT, 2026-2027. Refonte complète de JusticeGuide AI, reprise de zéro avec une base mesurée.

> **Avertissement.** JusticeAi informe et oriente. Il ne remplace ni un avocat, ni un juriste, ni un juge. Les fiches juridiques reprises de « Mon juriste » (violences basées sur le genre) sont marquées **à valider** tant qu'une relecture juridique n'a pas eu lieu. Voir `docs/reference/mon-juriste/A_VALIDER_JURIDIQUE.md`.

## État du projet

Phase 2, reprise du code. Le backend et le moteur de recherche de « Mon juriste » (dérivé de ce mémoire, spécialisé VBG), son design et la partie IA vocale d'AOCEDA sont repris, puis adaptés au droit ivoirien et OHADA. Le corpus s'élargit au-delà des VBG.

## Pile technique

- Back-end : Django, django-ninja, PostgreSQL (comptes), API sans état pour les visiteurs anonymes
- Recherche : index de mots, modèle de sens multilingue (ONNX), contrôle des citations
- Modèle de langage : OpenRouter, modèle local (Ollama) puis DeepSeek en secours ; Gemini pris en charge
- Voix : reconnaissance dioula et baoulé (Omnilingual, ONNX), traduction par le français, synthèse vocale
- Interface : application web Next.js publiée sur Vercel, design de « Mon juriste » (thèmes clair et sombre, eau vivante, verre liquide)

## Structure

| Dossier | Contenu |
|---|---|
| `backend/` | API Django : `config/`, `apps/` (`api`, `rag`, `llm`, `ai_assistant`), `tests/`, `requirements/` |
| `cerveau/` | Base de connaissances compilée : fiches, règles, services (`sources/`), index et embeddings (`build/`) |
| `corpus/` | Registre des textes officiels (`sources.csv`), PDF locaux (ignorés), articles extraits |
| `evaluation/` | Mesures rejouables : `rag/` (recherche, abstention), `voice/` (WER, CER) |
| `frontend/` | Interface web : `design/` (tokens générés), `public/` (polices, vidéos, images) |
| `tools/` | Outils : construction du cerveau, génération des tokens de design |
| `voice/` | Règles et métadonnées des données vocales ; aucun audio dans le dépôt |
| `docs/` | `diagrammes/` (UML, architecture, séquences, déploiement), `adr/` (décisions), `design/`, `reference/` |

## Règles du dépôt

1. Aucun secret dans le dépôt : tout passe par `.env` (modèle : `.env.example`).
2. Chaque texte de loi du corpus est enregistré dans `corpus/sources.csv` avec sa source, sa date, sa version, son empreinte et ses conditions de réutilisation.
3. Aucun enregistrement audio dans le dépôt. Les locuteurs donnent leur consentement.
4. Les mesures de qualité (Recall@K, MRR, abstention, taux d'erreur vocal) sont rejouables par script.
5. Aucune réponse n'est présentée comme juridiquement validée sans relecture.

## Démarrer

    copy .env.example .env      # puis remplir les valeurs
    docker compose up -d db     # PostgreSQL (comptes), pas nécessaire pour l'API sans état

    cd backend
    python -m venv ..\.venv-backend
    ..\.venv-backend\Scripts\pip install -r requirements\base.txt
    ..\.venv-backend\Scripts\python manage.py test tests

## Contribuer

Voir `CONTRIBUTING.md` (branches, messages de commit, tests).