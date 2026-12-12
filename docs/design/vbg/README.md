# Design de « Mon juriste » (VBG), repris a la lettre pour JusticeAi

Date de la reprise : 2026-12-12. Source : `D:\VBG\VBG` (Flutter, Android), branche `feat/rag-django`.
Le front VBG est en Flutter : son code ne se reutilise pas tel quel. Ce qui se recupere a la lettre, c'est le design : valeurs, composants, assets, ecrans.

## Regle de verite

1. **Le code Dart fait foi** (`lib/design_system/tokens/*.dart`). `DESIGN.md` est la specification d'origine et accuse du retard : par exemple, le texte principal sombre est `#F4F3EC` dans le code et `#EEEDE4` dans `DESIGN.md`.
2. Les captures de `captures-refonte/` (theme clair et sombre) montrent l'etat le plus recent.
3. `DESIGN.md` reste la reference pour les regles de securite et d'accessibilite qui structurent les ecrans (bouton Quitter, pilule 1308, cibles de 48 px, jamais d'orange ni de violet, zero tiret cadratin dans les textes).

## Ce qui est dans le depot

| Chemin | Contenu |
|---|---|
| `frontend/design/vbg-tokens.css` | Variables CSS **generees** depuis le code Dart par `scripts/design/gen_vbg_tokens.py` : 31 roles de couleur en theme sombre et clair (`[data-theme="dark"|"light"]`), couleurs fixes (eau, leurres), rayons, espacements, typographie, durees et courbe d'animation, classes de texte `.mj-*`. Ne pas editer a la main : relancer le script. |
| `frontend/design/flutter-reference/` | Copie en lecture des composants Dart (`design_system/components`, `themes`, `water`) : reference exacte pour porter chaque composant. |
| `frontend/design/shaders/living_water.frag` | Shader de l'eau nocturne (GLSL Flutter) a porter en WebGL. |
| `frontend/public/fonts/` | Noto Sans (400, 500, 600, 700) et Noto Serif (400, 600, 700), licence SIL OFL 1.1, glyphes ivoiriens verifies (e ouvert, o ouvert, eng, tons). |
| `frontend/public/video/` | `day_water.mp4` (jour, recadre de `Wall.mp4` de Justice AI), `dawn_water.mp4`, `dusk_water.mp4`, `water_loop.mp4` (nuit). |
| `frontend/public/images/vbg/` | Images fixes de chaque eau (`*_still.jpg`) et logos `mon_juriste_logo*.png` (marque VBG : a remplacer par celle de JusticeAi si besoin). |
| `docs/design/vbg/` | `DESIGN.md`, `REFONTE.md` (simplification de 107 a environ 20 ecrans, theme clair/sombre, gestes), `DECISIONS.md`, `inventaire_ecrans.md`. |
| `docs/design/vbg/captures-refonte/` | 30 captures de l'etat actuel (accueil, conversation, droits, options, demarches, aide, rapport, reglages, menu, leurres...) en clair et en sombre. |

Non copies (a consulter sur le poste de Madjid) : `D:\VBG\VBG\docs\captures_all_107` (les 107 ecrans, 19 Mo), `maquettes_captures` (114 maquettes), `reference_venice` (captures d'un site tiers, etude uniquement).

## L'eau vivante (fond d'ecran)

- Theme clair : `day_water.mp4` (matin : `dawn_water.mp4`), voile creme. Theme sombre : `water_loop.mp4` (soir : `dusk_water.mp4`).
- Niveaux (`water_tier.dart`) : tier 0 (leurres et code : aucun fond), tier 1 (accueil, ecoute : voile en 3 zones 70 % / 55 % / 70 %), tier 2 (contenu, dossier, reglages : voile uniforme de 80 %), jeunes (image fixe, voile 82 % `#16202C`), tier 3 (urgences, erreurs, scanner : fond uni, aucun mouvement).
- Replis automatiques en image fixe : memoire de 2 Go ou moins, batterie sous 15 %, animations reduites, erreur du shader. A reproduire sur le web (`prefers-reduced-motion`, `saveData`).

## Pour porter un ecran sur le web

1. Lire la capture `captures-refonte/<ecran>_clair.png` et `_sombre.png`.
2. Lire le composant Dart correspondant dans `flutter-reference/` (rayons, marges, etats).
3. N'utiliser que les variables `--mj-*` : aucune couleur, rayon ou marge en dur.
4. Verifier les deux themes et une largeur de 320 px.