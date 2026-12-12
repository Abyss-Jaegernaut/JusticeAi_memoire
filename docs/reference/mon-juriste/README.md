# Backend et corpus repris de « Mon juriste » (VBG)

Date de la reprise : 2026-12-12. Source : `D:\VBG\VBG` (depot https://github.com/silvercross2021-web/VBG), branche `feat/rag-django`, dernier commit `bdd4427` + modifications non commitees du poste (fiches du cerveau, `tests_rag/generer_cas.py`).
Decision de Madjid : « Mon juriste » est un derive de JusticeAi specialise sur les VBG, plus avance. On reprend son backend Django (concu pour etre recupere) et son design.

## Ce qui est repris

| Dossier | Contenu |
|---|---|
| `backend/apps/api`, `backend/apps/rag`, `backend/apps/llm`, `backend/config`, `backend/tests` | API Django sans etat (django-ninja) : `GET /api/v1/sante`, `POST /api/v1/analyser`. RAG (recherche, composeur, controle des citations), IA interchangeable (`aucun`, `factice`, `gemini`, `openai_compatible`) avec plusieurs cles et service de secours. |
| `cerveau/` | `sources/` (10 fiches VBG, regles, services), `schema_reponse.json`, `build/` (corpus, index, embeddings). `build/modele.onnx` (25 Mo, MiniLM multilingue int8) n'est PAS dans git : `python tools/construire_cerveau.py --exporter-modele`. |
| `tools/construire_cerveau.py` | Fabrique le cerveau a partir des sources. |
| `evaluation/rag/` | Banc d'essai du RAG (`python evaluation/rag/mesurer.py`). |
| `docs/reference/mon-juriste/` | Plan du RAG et du back-end, points juridiques a valider, perimetre, simulations, ressources, avancement. |

Le `.env` de VBG n'est pas copie. Modele de variables : `backend/.env.example`.

## Verification faite a la reprise

`python manage.py test tests` (dans `backend/`, environnement `.venv-backend`) : 23 tests, tous verts, avec le modele de sens charge.

## Cohabitation avec l'import AOCEDA

`backend/apps/ai_assistant` (import AOCEDA : voix dioula, baoule, wolof, appel Live) n'est pas charge par les reglages VBG (`INSTALLED_APPS = []`). Les deux coexistent sans conflit (le code d'origine de VBG vit maintenant dans `apps/api`, `apps/rag` et `apps/llm`). A terme : un seul projet Django avec PostgreSQL, les routes VBG (`api/`) et les modules de voix branches dessus.

## Ce qu'il reste a adapter pour JusticeAi

1. **Base de donnees** : VBG n'en a aucune (choix de confidentialite). JusticeAi veut PostgreSQL (corpus, historique pour les comptes, retours). A decider ce qui reste sans etat (visiteur anonyme) et ce qui est garde (compte).
2. **Corpus** : les 10 fiches et le corpus sont centres sur les violences basees sur le genre (132 a 137 articles). JusticeAi couvre le droit ivoirien et OHADA au sens large : elargir les sources (textes dans `D:\VBG\MonJuriste_Juridique\01_Textes_officiels`, base de la juriste de l'equipe).
3. **Validation juridique** : les fiches sont marquees « a valider » (voir `docs/reference/mon-juriste/A_VALIDER_JURIDIQUE.md`). Rien n'est a presenter comme valide sans relecture.
4. **Voix** : brancher l'ecoute dioula/baoule (import AOCEDA) sur `POST /analyser`, apres mesure commune des modeles.
5. **Fournisseurs d'IA** : cles a creer par Madjid ; l'ordre prevu pour JusticeAi (OpenRouter, modele local, DeepSeek) differe du defaut Gemini de VBG.

## Provenance et equipe

Corpus et fiches : travail de l'equipe HEXAVENOM (juriste de l'equipe : base d'articles et corrections). Verifier l'accord de l'equipe avant toute publication publique du depot.