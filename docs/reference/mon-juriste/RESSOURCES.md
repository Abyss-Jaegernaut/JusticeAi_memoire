# Ressources, paquets, polices, médias et outils (`RESSOURCES.md`)

**Référence réglementaire :** Article 6 du règlement Tech4Her 2026 (`docs/tdr.pdf`) et section 10 du prompt de mission.  
Ce document recense de manière transparente l'ensemble des SDK, paquets logiciels, polices, médias, outils de traitement et outils d'IA utilisés pour le projet « Mon juriste » (identité technique neutre `Notes` / `org.carnet.notes`).

---

## 1. SDK & Frameworks applicatifs

| Composant | Version | Licence | Source | Usage |
|---|---|---|---|---|
| **Flutter SDK** | `3.44.2` (`channel stable`) | BSD-3-Clause | https://flutter.dev | Framework UI multiplateforme Android |
| **Dart SDK** | `3.12.2` | BSD-3-Clause | https://dart.dev | Langage applicatif |
| **Android Gradle Plugin (AGP)** | `9.0.1` | Apache-2.0 | Android SDK / Google Maven | Compilation Android (`minSdk = 26`, `compileSdk = 36`, `targetSdk = 36`) |
| **Kotlin Gradle Plugin** | `2.3.20` | Apache-2.0 | JetBrains / Maven Central | Pont natif Android (`MainActivity.kt`) |
| **Gradle Wrapper** | `9.1.0` | Apache-2.0 | Gradle Services | Orchestration du build Android |

---

## 2. Paquets Dart / Flutter (`pubspec.yaml`)

Aucun paquet de publicité, de suivi (tracking), d'analytique ou de réseau tiers n'est inclus.

| Paquet | Contrainte | Licence | Auteur / Source | Usage |
|---|---|---|---|---|
| `flutter_riverpod` | `^3.4.3` (résolu `3.5.0`) | **MIT** | Remi Rousselet (`pub.dev/packages/flutter_riverpod`) | Solution unique de gestion d'état et injection de dépendances (`ProviderScope`) |
| `go_router` | `^18.0.1` (résolu `18.1.4`) | **BSD-3-Clause** | Flutter Team (`pub.dev/packages/go_router`) | Routeur déclaratif des 107 écrans usagers et garde `!kReleaseMode` de la galerie |
| `flutter_lucide` | `^1.41.0` (résolu `1.81.0`) | **MIT** | Lucide / `flutter_lucide` (`pub.dev/packages/flutter_lucide`) | Famille unique d'icônes au trait fin (`lucide.ttf`, tree-shaken à `1 304` o en release) |
| `flutter_lints` *(dev)* | `^6.0.0` | **BSD-3-Clause** | Dart Team (`pub.dev/packages/flutter_lints`) | Règles d'analyse statique (`flutter analyze`) |

*(Dépendances transitives de `flutter_riverpod` et `go_router` : `riverpod`, `state_notifier`, `collection`, `meta`, `logging` — toutes sous licences MIT ou BSD-3-Clause.)*

---

## 3. Polices embarquées (`assets/fonts/`)

Toutes les polices sont embarquées localement (aucun téléchargement réseau à l'exécution).  
Couverture vérifiée à 100 % par `scripts/verify_fonts.py` (`fontTools`) pour le français et les langues ivoiriennes (`ɛ` `U+025B`, `ɔ` `U+0254`, `ŋ` `U+014B`, `Ɛ`, `Ɔ`, `Ŋ`, signes diacritiques de ton `U+0300`..`U+0304`, `U+030C`, tables `GSUB` + `GPOS` `kern`/`mark`/`mkmk`).

| Fichier | Famille & graisse | Taille | Source officielle | Licence |
|---|---|---:|---|---|
| `NotoSans-Regular.ttf` | `NotoSans` (`400`) | `621 572` o | `github.com/notofonts/notofonts.github.io` (`fonts/NotoSans/hinted/ttf/`) | **SIL Open Font License 1.1** (`assets/fonts/OFL.txt`) |
| `NotoSans-Medium.ttf` | `NotoSans` (`500`) | `619 976` o | Idem | **SIL OFL 1.1** |
| `NotoSans-SemiBold.ttf` | `NotoSans` (`600`) | `625 052` o | Idem | **SIL OFL 1.1** |
| `NotoSans-Bold.ttf` | `NotoSans` (`700`) | `631 484` o | Idem | **SIL OFL 1.1** |
| `NotoSerif-Regular.ttf` | `NotoSerif` (`400`) | `712 444` o | `github.com/notofonts/notofonts.github.io` (`fonts/NotoSerif/hinted/ttf/`) | **SIL OFL 1.1** |
| `NotoSerif-SemiBold.ttf` | `NotoSerif` (`600`) | `739 428` o | Idem | **SIL OFL 1.1** |
| `NotoSerif-Bold.ttf` | `NotoSerif` (`700`) | `747 144` o | Idem | **SIL OFL 1.1** |
| `OFL.txt` | Texte de licence | `4 396` o | `github.com/google/fonts` (`ofl/notosans/OFL.txt`) | **SIL OFL 1.1** |

Total des 7 polices TTF : `4 697 100` octets (`4,48 Mo`).

---

## 4. Médias, shaders et icônes du lanceur

| Ressource | Type | Source & Licence | Notes |
|---|---|---|---|
| `assets/shaders/living_water.frag` | Shader GLSL / Flutter RuntimeEffect | Créé dans le projet (domaine projet) | Eau nocturne générée par code (`<= #4E6884`), zéro média Venice copié |
| `android/app/src/main/res/mipmap-*/ic_launcher*.png` | 25 icônes PNG neutres (5 alias x 5 densités) | Générées localement via script Python `Pillow` | Icônes neutres (`Notes`, `Notes vocales`, `Cours et révisions`, `Calculatrice`, `Météo`), zéro logo Flutter ni mot sensible |
| Référence visuelle Venice (`docs/reference_venice/`) | Captures d'observation Phase 1 | `https://venice.ai/chat` (observation du 27/11/2026) | Documentation d'étude uniquement ; aucun média, vidéo (`dark-waves-loop-v2.mp4`), logo ou police de Venice n'est embarqué dans l'application |

---

## 5. Outils Python de développement, d'extraction et de vérification

| Outil / Bibliothèque | Version / Usage | Licence | Fichier du projet |
|---|---|---|---|
| **Python** | `3.x` | PSF License | `scripts/` |
| **BeautifulSoup4** (`bs4`) | Extraction DOM des 114 `<figure>` de `docs/maquettes.html` | **MIT** | `scripts/extract_maquettes.py` |
| **Playwright** (Python) | Captures automatisées de maquettes et relevés CSS Venice (`375x812`) | **Apache-2.0** | `scripts/extract_maquettes.py` |
| **imageio-ffmpeg** | Inspection et échantillonnage de luminance de référence (Phase 1) | **BSD-2-Clause** | Phase 1 (`venice_observation.json`) |
| **fontTools** | `4.59.2` — Vérification automatisée des glyphes ivoiriens et tables `GSUB`/`GPOS` | **MIT** | `scripts/verify_fonts.py` |
| **Pillow (`PIL`)** | `12.1.0` — Génération des icônes neutres multi-densité du lanceur Android | **HPND / MIT-CMU** | Génération `mipmap-*` (Phase 2) |

---

## 6. Outils d'intelligence artificielle utilisés (TDR Art. 6)

Conformément à l'article 6 du règlement Tech4Her 2026 :
- **Équipe d'agents IA de développement :** Assistance à l'analyse du cahier des charges, à l'extraction et à l'inventaire des 114 écrans de maquette, à l'étude de contraste WCAG 2.1, à l'architecture logicielle Flutter/Android, à l'écriture du code source et à la rédaction des tests automatisés.
- **Limites strictes respectées :** Aucun texte juridique, numéro d'urgence, traduction en langue nationale (Dioula, Baoulé, Wolof) ni validation médicale n'a été inventé par IA ; toutes les données simulées sont explicitement documentées dans `SIMULATIONS.md` et les points juridiques à valider dans `A_VALIDER_JURIDIQUE.md`.
