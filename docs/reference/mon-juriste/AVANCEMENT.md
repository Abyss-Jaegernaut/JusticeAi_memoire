# Avancement du projet « Mon juriste » (`AVANCEMENT.md`)

**À lire en premier à chaque nouvelle session** (règle du prompt §8).
**Dernière mise à jour :** 2026-11-27

---

## Vue d'ensemble des phases

| Phase | Contenu | Statut | Livrables clés |
|---|---|---|---|
| **Phase 1 — Comprendre** | Extraction des 114 écrans HTML, captures, inventaire, observation Venice mobile (`375x812`), spécification visuelle et arbitrages | **DONE** | `scripts/extract_maquettes.py`, `docs/inventaire_ecrans.md`, `docs/maquettes_captures/` (114 PNG), `docs/reference_venice/` (5 PNG + `venice_observation.json`), `DESIGN.md`, `DECISIONS.md`, `A_VALIDER_JURIDIQUE.md`, `SIMULATIONS.md` |
| **Phase 2 — Fondations** | Initialisation git, socle Flutter/Android neutre (`Notes` / `org.carnet.notes`), polices Noto vérifiées, `design_system/`, `LivingWaterBackground`, socle `core/` + `data/` + `dev_gallery` + tests | **DONE** | Commit `419971d` (`lib/design_system/`, `lib/water/`, `assets/shaders/living_water.frag`, `lib/core/`, `lib/data/`, `lib/app/`, `lib/features/dev_gallery/`, 68 tests) |
| **Phase 3 — Écrans pilotes** | `Accueil`, `Menu`, `Reglages` (L1 + L2) + captures `360x800`, `375x812`, `412x915`, comparaison côte à côte avec `docs/reference_venice/`, corrections visuelles | **DONE** | Commit `bf9348e` (`lib/features/home/`, `lib/features/settings/`, `lib/features/shared/`, `docs/captures_phase3/` 6 PNG, 74 tests) |
| **Phase 4 — Parcours P0** | Leurres fonctionnels (Notes & Calculatrice), PIN/contrainte, alertes, urgences, lancement, écoute, clavier intégré ivoirien, questions guidées, droits, 5 options égales, démarches, annuaire manuel, rapport, QR/PDF, espace jeunes, proche | **DONE** | `lib/features/discretion/`, `lib/features/journey/`, `lib/features/rights_report/`, `lib/features/youth_and_more/` |
| **Phase 5 — Complétion 107/107** | Implémentation exhaustive des 107 écrans dans `screen_factory.dart` (zéro placeholder restant), alignement asynchrone sur les 9 repositories | **DONE** | `lib/features/screen_factory.dart` (switch exhaustif sur les 107 `AppScreenId`), `flutter analyze` 0 erreur |
| **Phase 6 — Contrôle qualité & livraison** | Tests automatisés des 107 écrans, captures des 107 écrans (`docs/captures_all_107/`), stress `320 dp` + `200 %`, audit statique, APK release `--split-per-abi` mesurés, `README.md` | **DONE** | `test/qa/all_107_screens_qa_test.dart` (77/77 tests verts), `docs/captures_all_107/` (107 PNG), `flutter analyze` 0 issue, APK release (`armeabi-v7a`: **16,86 Mo**, `arm64-v8a`: **19,29 Mo**, `x86_64`: **20,70 Mo**), `README.md` |
