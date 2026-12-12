# Design System & Venice Adaptation Specification — « Mon juriste » (`DESIGN.md`)

**Author:** Agent A2 (Directeur artistique Venice)  
**Date:** 2026-11-27  
**Reference:** `docs/reference_venice/` (live capture of `https://venice.ai/chat/agent` at `375x812` dark theme) + `ORIGINAL_REQUEST.md` §4–5 + `Cahier des charges` (`U-*`, `ACC-*`, `URG-*`, `OPT-*`, `JEU-*`, `SEC-*`, `ACS-*`, `UX-*`).  
**Scope:** All **107 in-scope user-app screens** (excluding `Main` and 6 `Pro*` screens).

> **Core Rule:** The HTML maquette (`Mon_juriste_maquettes_final.html`) defines **WHAT** to show (copy, flows, legal & safety rules). Venice mobile defines **HOW** to present it (calm dark living water, breathing room, thumb-zone bottom actions, hairline translucent surfaces, single primary CTA per screen). Project safety, zero-account, and legal rules ALWAYS override Venice resemblance.

---

## 1. Design Token Specification

*No screen outside `lib/design_system/` may hardcode any color, radius, spacing, or text style. All tokens live in `AppColors`, `AppRadii`, `AppSpacing`, `AppTypography`, and `AppMotion`.*

### 1.1 Color Tokens (`AppColors`)

| Token | Hex / RGBA | Role | Verified Contrast (WCAG 2.1) |
|---|---|---|---|
| `nightBg` | `#0E1217` | Primary nocturnal canvas & Tier 3 solid screen background | Base dark surface |
| `panelBg` | `#13181D` | Side drawer (`Menu`) & bottom sheets (`Reglages`) opaque surface | `ivoryText` = **15.19:1** |
| `elevatedSurface` | `#181E24` | Scrollable dark cards, grouped settings cards, 5 equal option cards | `ivoryText` = **14.30:1** |
| `youthSurface` | `#16202C` | Softer, ultra-legible calm background tint for Youth Space (`<18`) | `ivoryText` = **13.99:1** |
| `surfaceLight4` | `rgba(255,255,255,0.04)` | Subtle row/card fill inside dark sheets & active menu item | Paired with `panelBg` |
| `borderHairline6` | `rgba(255,255,255,0.06)` | Hairline `1dp` border for cards, rows, chips | Subtle structural edge |
| `borderInput8` | `rgba(255,255,255,0.08)` | Hairline `1dp` border for the Home bottom glass input card | Subtle glass edge |
| `glassFill` | `rgba(0,0,0,0.20)` + `blur(19)` | Translucent glass for docked Home input card, chips, emergency banner | `ivoryText` = **11.83:1** over Tier 1 veiled peak |
| `glassFillReinforced` | `rgba(0,0,0,0.55)` + `blur(19)` | Strengthened glass if underlying luminance approaches edge threshold | `ivoryText` = **11.67:1+** |
| `glassOpaqueFallback` | `#151B22` (`1dp` `#252E39` border) | Opaque fallback when `<= 2 GB RAM`, `< 15%` battery, or `reduceMotion` | `ivoryText` = **14.5+:1** |
| `ivoryText` | `#EEEDE4` | Primary text, hero headings, `Quitter` pill fill, circular mic fill | **15.99:1** on `nightBg`; **10.07:1** on Tier 1 peak |
| `secondaryText` | `#A2A6AA` | Subtitles, grey section headers, inactive icons, hints | **7.67:1** on `nightBg`; **4.83:1** on Tier 1 peak |
| `tertiaryText` | `#8B9095` | Ultra-subtle decorative dividers or non-essential captions on `nightBg` ONLY (`5.85:1` on `#0E1217`, `5.23:1` on `#181E24`; use `#A2A6AA` over water) | **5.85:1** on `nightBg` |
| `iconOnIvory` | `#0D0C08` | Mic/action icon inside circular ivory Speak button | **16.65:1** on `#EEEDE4` |
| `primaryAction` | `#1E4E9C` | **Solid** primary CTA button fill & active switch track (chosen over `#125CA1`; see `DECISIONS.md` DEC-02) | `#FFFFFF` label = **8.00:1** (AAA); **NEVER** use `#1E4E9C` as text on dark bg (`2.35:1`) |
| `onPrimaryAction` | `#FFFFFF` | Text/icon/switch-thumb inside `#1E4E9C` primary buttons & toggles | **8.00:1** on `#1E4E9C` |
| `linkBlue` | `#B3D0EB` | Text links, active tab/chip accents, active icons on dark surfaces | **11.76:1** on `nightBg`; **10.51:1** on `elevatedSurface` |
| `emergencyRed` | `#C42B2B` | Strictly reserved for `1308` / `116` emergency pills, emergency CTAs, and destructive data wipe | `#FFFFFF` label = **5.63:1** (AA); **3.34:1** edge vs `nightBg` |
| `verifiedBadgeBg` | `#1F6E58` | `"Texte conforme au Journal officiel"` / verified service badge (paired with check icon + text) | `#FFFFFF` label = **6.10:1** (AA) |
| `quitterBg` / `quitterFg` / `quitterBorder` | `#EEEDE4` / `#0E1217` / `#26303B` (`1.5dp`) | High-contrast `Quitter` pill on all 102 non-decoy screens | Internal **15.99:1**; edge **10.07–15.99:1** on all dark/water surfaces |
| `decoyNotesBg` / `decoyCalcBg` | `#F7F6F2` / `#0B0C0F` | Isolated `DecoyTheme` only (`Leurre`, `LeurreVide`, `LeurreCalc`) | Standard light/dark utility contrast |

**Strictly Forbidden Hues (Zero Tolerance):**
- **NO Orange / Amber** (no `#FF9800`, no amber warning banners, no warm golden tints).
- **NO Violet / Purple** (`UX-04`).
- **NO Venice Gold (`#BEA989`)** (neither in UI accents nor in water reflections).
- **NO color-only status**: every status badge (`verified`, `à vérifier`, `hors ligne`, `danger`) carries an icon + explicit French/localized label.

### 1.2 Radii Tokens (`AppRadii`)

| Token | Value | Usage |
|---|---|---|
| `pill` | `999dp` | `1308` / `116` pills, `Quitter` pill, circular mic button, situation chips, toggle switches |
| `inputCard` | `28dp` (compact `<360dp` wide) / `32dp` (standard) | Home & Conversation bottom glass input card (`ORIGINAL_REQUEST.md` §4.6) |
| `sheetTop` | `16dp`–`24dp` (`16dp` Venice ref / `20dp` Flutter sheet) | Bottom sheet top-left & top-right corners (`Reglages`, modals) |
| `card` | `16dp` | Content cards, grouped L2 settings containers, 5 equal option cards, emergency cards |
| `row` / `secondaryBtn` | `8dp`–`12dp` (`10dp` default) | Menu items, L2 inner rows, secondary buttons, segment tabs, filter pills |

### 1.3 Spacing, Layout Grid & Touch Targets (`AppSpacing`)

- **Base grid:** `4dp` (`4`, `8`, `12`, `16`, `20`, `24`, `32`, `48`).
- **Horizontal screen margin:** `16dp` on `320dp–360dp` screens; `20dp` on `>=375dp` screens (`8dp` outer margin allowed for docked Home input card matching Venice's `359px` on `375px`).
- **Minimum touch target:** **`48 x 48dp`** on EVERY interactive element (`ACS-05`), including:
  - Top-left menu/back icon (`24dp` icon inside `48x48dp` hit area)
  - `1308` / `116` pills (`32–36dp` visual height inside `48dp` vertical hit wrapper)
  - `Quitter` pill (`36dp` visual height inside `48dp` hit wrapper)
  - Situation chips (`34–38dp` visual height inside `48dp` vertical hit wrapper)
  - Circular ivory Speak button (`48x48dp` visual & hit target, `>=48dp`)
- **Responsive bounds:** Must render cleanly without horizontal overflow or clipped text from **`320dp` width** (`4.5"` phones) up to **`412dp+`**, and up to **`200%` system font scale** (`MediaQuery.textScalerOf(context)`).

### 1.4 Typography (`AppTypography`)

- **Font families (bundled 100% offline in `assets/fonts/`, SIL OFL, ZERO network fetch):**
  - `NotoSerif` (`Regular 400`, `SemiBold 600`): Hero welcome headings on `Langue`, `Accueil1–3`, `Profil`, `Accueil`.
  - `NotoSans` (`Regular 400`, `Medium 500`, `SemiBold 600`, `Bold 700`): All UI labels, body text, cards, legal quotes, buttons, Youth Space.
- **Ivorian language glyph mandate (`UX-01`):** Font binaries MUST be verified in M2 to contain precomposed & combining support for `ɛ`, `ɔ`, `ŋ`, `Ɛ`, `Ɔ`, `Ŋ`, and tone diacritics (`́`, `̀`, `̂`, `̃`, `̄`, `̌`) for Dioula, Baoulé, and Wolof.
- **Scale:**
  - `heroSerif`: `28–30sp` (`height: 1.25`, weight `400`, `#EEEDE4`) — scales gracefully down on `320dp` / `200%`.
  - `pageTitle`: `22–24sp` (`NotoSans SemiBold`, `height: 1.28`).
  - `sectionHeader`: `14sp` (`NotoSans Medium`, `#A2A6AA`, `letterSpacing: 0.2`).
  - `body`: **`16sp` minimum** (`height: 1.45`, `#EEEDE4`). Never below `16sp` for readable content!
  - `bodyYouthSmall` (`JeunesPetit`, `<12` ans): **`18sp`** (`height: 1.50`, max 8 words/sentence).
  - `caption` / `prototypeFooter`: `12–13sp` (`11–12sp` only for persistent legal footer `"Prototype non officiel..."` so it fits `320dp` cleanly, never used for legal info).
- **Copy rule (`UX-06`):** Zero em-dashes (`—`) anywhere in displayed UI strings; use `:`, `,`, or `·`.

### 1.5 Iconography & Motion (`AppMotion`)

- **Icons:** Single thin-stroke open-source family (`Material Symbols Outlined` at `weight: 300` OR `lucide_icons_flutter` at `1.5dp` stroke). Zero filled heavy Material icons, zero Venice brand icons.
- **Durations & Curves:**
  - Screen/route fade-slide: `220ms`, `Curves.easeOutCubic`.
  - Side drawer (`Menu`): `260ms`, `Curves.easeOutCubic`.
  - Settings bottom sheet (`Reglages`): `280ms` rise, `220ms` internal L1->L2 horizontal slide.
  - Mic listening slow concentric wave (`Ecoute`): `2400ms` calm sine pulse (`#B3D0EB` / `#EEEDE4` at `12–28%` opacity).
  - `reduceMotion` (`MediaQuery.disableAnimations`): Replaces slides/pulses with instant switch or `120ms` opacity crossfade; disables `LivingWaterBackground` animation (static frame).

---

## 2. Core Layout Specifications (Venice-Adapted Templates)

### 2.1 Persistent Top Bar & `Quitter` + Emergency Banner (`ACC-02`, `ACC-04`, `JEU-02`)

Present on **102 / 107** in-scope screens (excluded ONLY on the 5 decoy/pre-unlock screens `Leurre`, `LeurreVide`, `LeurreCalc`, `Code`, `PinErreur`):
- **Height:** `56dp` (`SafeArea` top respected, transparent over water or `#0E1217`/`#13181D`).
- **Left slot (`48x48dp`):**
  - On `Accueil`: Hamburger/sidebar icon (`#EEEDE4` / `#A2A6AA`), opens `Menu`.
  - On sub-screens: Back arrow `<-` (`#EEEDE4`), pops or returns to parent screen.
- **Center/Right persistent safety cluster (NEVER shifts position, NEVER hidden behind bottom sheets):**
  - **Youth screens (`Jeunes*`, `QuestionAge`, `Enfant`, `Profil` when minor shown):** Red pill **`116`** (`#C42B2B` fill, `#FFFFFF` text + phone icon) **STRICTLY BEFORE** Red pill **`1308`** (`#C42B2B` fill, `#FFFFFF` text). Both tap to `AvantAppel` (or `Urgences`).
  - **All other non-decoy screens:** Red pill **`1308`** (`#C42B2B` fill, `#FFFFFF` text + phone icon, `36dp` visual height inside `48dp` touch zone).
  - **Rightmost fixed slot:** High-contrast **`Quitter`** ivory pill (`#EEEDE4` fill, `#0E1217` exit icon + `"Quitter"`, `1.5dp #26303B` border, `999dp` radius, `36dp` visual height inside `48dp` touch zone). Triggers `<1s` wipe + exit to OS Home or Decoy (`SEC-01`).
- **Persistent Home Emergency Banner (`ACC-02`, directly below top bar on `Accueil`):**
  - Sleek horizontal-scrolling glass strip (`rgba(0,0,0,0.28)` + `blur(19)` or `#151B22` fallback, `1dp` `white 8%` border, `12dp` radius, `48dp` touch height).
  - Displays: `Urgences :` `1308 (gratuit)` · `116 (gratuité à vérifier)` · `Police 110 / 111 / 170` · `SAMU 185` · `Pompiers 180` · tap any or `"Tout voir"` -> `Urgences` / `AvantAppel`.
  - Always visible above the fold, **never** tucked inside `Menu`.

### 2.2 Home Screen (`Accueil`) — Top-to-Bottom Anatomy

1. **Top Bar:** Left Menu icon | Right `1308` red pill + `Quitter` ivory pill.
2. **Emergency Banner (`ACC-02`):** Always-visible horizontal glass strip immediately under Top Bar.
3. **Discrete Connectivity Status Pill (`M-01`):** Centered or subtle left pill under banner: `"Hors ligne"` (default, icon + label, `#181E24` + `white 6%` border) or `"En ligne"` (`#181E24` + `#B3D0EB` dot + label). Tappable to open `EnLigne` / connectivity info.
4. **Open Water Hero Zone (generous negative space over Tier 1 living water):**
   - Subtle minimalist scales line icon (`24dp`, `#B3D0EB` / `#EEEDE4` at `80%`, NOT a Venice logo).
   - App title **`Mon juriste`** (`NotoSerif` `28–30sp`, `#EEEDE4`).
   - Mandatory subtitle **`Information et orientation juridique`** (`NotoSans` `14sp`, `#B3D0EB`, `ACC-07`).
   - Short calm greeting (`16sp`, `#A2A6AA`, e.g., `"Parlez ou écrivez en toute confidentialité."`).
   - *Strictly NO promo/news/Discover card in the center.*
5. **Horizontal Scrolling Situation Chips (`ACC-03`):**
   - Single-row `ListView.horizontal` (`padding: 0 16dp`, `gap: 8dp`) directly above the input card.
   - Chips (`999dp` radius, `rgba(0,0,0,0.20)` + `white 6%` border, `36dp` visual height inside `48dp` touch wrapper, thin situation icon + `#EEEDE4` `14sp` label): `Coups`, `Insultes et menaces`, `Argent confisqué`, `Violences sexuelles`, `Harcèlement`, `Mariage forcé`, `Violences en ligne`, `Enfant en danger`, `Expulsion du domicile`, `Pension et garde`, `Héritage`, plus **`Tout voir ->`** (`Situations`).
   - *Performance note:* Chips are small static-height pills; if `ListView.horizontal` lags on 2GB RAM, render without `BackdropFilter` inside list items (solid `rgba(14,18,23,0.72)` + `1dp white 8%` border).
6. **Bottom Glass Input Card (`ACC-01`, thumb zone, `8–12dp` side margin, `28–32dp` radius):**
   - `rgba(0,0,0,0.20)` + `blur(19)` (fallback `#151B22`) + `1dp rgba(255,255,255,0.08)` border.
   - Top row: Tappable prompt `"Racontez ici, avec vos mots"` (`16sp`, `#A2A6AA`) -> opens `Clavier` (with `enableIMEPersonalizedLearning=false`, autofill off, copy disabled, built-in Ivorian keyboard option).
   - Bottom row:
     - Left: Tactile icon button (`48x48dp`) for **Situations en images** (grid/image icon, `#A2A6AA`) -> opens `Situations`. **ZERO paperclip / attachment / file upload icon.**
     - Right: Signature **Ivory Circular Mic Button** (`#EEEDE4` circle `48dp`, `#0D0C08` mic icon) paired right next to visible label **`"Appuyez pour parler"`** (`14sp` SemiBold `#EEEDE4`) -> opens `Ecoute`.
7. **Prototype Footer (`ACC-06`, below input card):**
   - Centered `11–12sp` `#A2A6AA`: `"Prototype non officiel, non validé par le MFFE. Données fictives."`

### 2.3 Side Navigation Drawer (`Menu`)

- **Geometry:** Slides from left (`260ms`), width **`85%`** of viewport (max `340dp` on large phones), opaque `#13181D` (`panelBg`), dark scrim (`rgba(0,0,0,0.60)`) over right `15%`.
- **Header:** Left `"Mon juriste"` (`NotoSerif` `20sp`) + subtitle `"Information et orientation juridique"` (`12sp` `#A2A6AA`); right `48x48dp` close/collapse icon; top-right safety `1308` + `Quitter` remain reachable or drawer closes cleanly on `Quitter` tap (better: `Quitter` triggers exit immediately from drawer too!).
- **Navigation Rows (`48dp` height, `10dp` radius, `16dp` horizontal padding):**
  - Active row: `rgba(255,255,255,0.04)` fill + `1dp rgba(255,255,255,0.06)` border + `#EEEDE4` text.
  - Inactive rows: transparent fill, thin `20dp` `#A2A6AA` outline icon + `16sp` `#EEEDE4` label.
  - **Exact 8 entries** (no Search bar, no Chats list, no Folders, no Minds/Studio/Discover):
    1. `Nouvelle conversation` (`Accueil` / reset ephemeral session)
    2. `Apprendre mes droits` (`Apprendre`)
    3. `Aide près de moi` (`Aide`)
    4. `Rouvrir un dossier` (`OuvrirDossier`)
    5. `Numéros d'urgence` (`Urgences` — highlighted with `#C42B2B` icon dot + label)
    6. `Pour qui je consulte` (`Profil` — `U-03` switchable anytime)
    7. `Réglages` (`Reglages` — opens Venice bottom sheet)
    8. `À propos et confidentialité` (`APropos`)
- **Bottom Footer (replaces Venice's Guest + Referral blocks):**
  - Hairline `white 6%` divider.
  - Text: **`"Sans compte, sans nom"`** (`14sp` SemiBold `#EEEDE4`) + `"Base juridique à jour au [date]"` (`12sp` `#A2A6AA`).

### 2.4 Settings Sheet L1 & L2 (`Reglages` & Subpages)

- **Container:** Nearly full-screen modal bottom sheet (`16dp` top gap on `812dp` -> `~92–97%` height depending on top safety bar clearance, `16–20dp` top radius, `#13181D` background). **Mandatory:** Persistent top bar (`1308` + `Quitter`) sits above/in the top safety zone so `1308` and `Quitter` remain 1-tap reachable while Settings are open (`ORIGINAL_REQUEST.md` §4.4).
- **Level 1 (`Reglages`):**
  - Top bar inside sheet: Left `X` close (`48dp` touch area, `24dp` `#A2A6AA` icon), centered title `"Réglages"` (`16–18sp` SemiBold).
  - Body: **Cardless airy list** (zero enclosing cards, `8dp` gap, `52–60dp` row height / `60dp` pitch, `8dp` row hover/press radius):
    - Thin icon (`20dp` `#EEEDE4`) | Title (`16sp` SemiBold `#EEEDE4`) + 1-line grey description (`14sp` `#A2A6AA`) | Right chevron (`20dp` `#A2A6AA`).
  - **Exact 6 sections** (**NO "Profil"** section):
    1. `Général` — Langue, genre des textes, taille et audio -> L2 subpage (`Langue`, `Genre`, text/audio toggles)
    2. `Confidentialité` — Toujours hors ligne, texte seulement, mode en ligne -> L2 subpage (`M-02`, `M-11`, `EnLigne`)
    3. `Discrétion` — Apparence, leurre, codes, secousse, effacement auto -> L2 subpage (`Apparence`, `Discretion`, `GuideSecurite`, `Inactivite`)
    4. `Packs hors ligne` — Modèles locaux et espace libre -> L2 subpage (`TestAppareil`, `Telechargement`)
    5. `Aide et mentions` — À propos, mentions, confidentialité, licences -> L2 subpage (`APropos`, `MentionsLegales`, `Conditions`, `Confidentialite`, `Licences`)
    6. `Effacer toutes les données` — Suppression immédiate (`#C42B2B` icon + `#EEEDE4` title) -> `ConfirmerEffacement`
- **Level 2 (Subpages inside the SAME sheet via horizontal slide `220ms`):**
  - Top bar: Left `<-` back (`48dp` touch area, `20dp` `#A2A6AA` icon), centered subpage title (`14–16sp` Bold `#EEEDE4`), right `X` close (`48dp` touch area, `24dp` `#A2A6AA`).
  - Body: Grey section headers (`14sp` `#A2A6AA`, indented `24dp`, `16dp` top / `8dp` bottom) above **grouped dark cards** (`rgba(255,255,255,0.04)` over `#13181D` / `#181E24`, `16dp` outer radius per §4.6, `16dp` inner padding, `1dp white 6%` border, `14sp` SemiBold title + `14–16sp` regular description).
  - Controls: Compact custom-themed pill switches matching Venice's `32x18dp` visual track + `16x16dp` `#FFFFFF` thumb inside a `48dp` touch zone (`#1E4E9C` active track, `rgba(255,255,255,0.08)` inactive track).

### 2.5 Conversation, Guided Questions, 5 Equal Options & Youth Space

- **Conversation (`Conversation`, `Reponse`):** Tier 2 darkened water (`80%` `#0E1217` veil). Generous spacing (`16dp` vertical gap). User turn in right-aligned subtle dark slate card (`#181E24`, `16dp` radius); assistant response in clean left-aligned typography with `"En clair"` summary, certainty status pill (icon + label), verbatim expandable source (`Article`), `"Écouter"` button, and fixed bottom glass input card (`Conversation`).
- **Guided Questions (`Question1–6`, `QuestionLien`, `QuestionAge`):** Tier 2 darkened water. Top progress counter (`"Question 2 sur 6"` + subtle `#B3D0EB` progress bar on `#232C37` track). One question per screen (`22sp` `#EEEDE4`), `"Écouter"` button, vertical list of `#181E24` pictogram+label option cards (`>=56dp` height, `16dp` radius, `1dp white 6%` border). Bottom pinned secondary controls: `"Je préfère ne pas répondre"` (always present, non-blocking) and `"Faire une pause"` (locks session for `<=10 min` with 4-digit code -> `Pause`). Never asks `"pourquoi"`.
- **5 Equal Options (`Options`):** Tier 2 darkened water. Intro `"Vos options"` + `"Écouter"`. **Strict Equality Contract (`OPT-01`):** All 5 cards (`Ordonnance de protection`, `Plainte pénale`, `Voie civile`, `Accompagnement sans justice`, `Simple information`) MUST share the **exact same card component**, identical `#181E24` background, identical `1dp white 6%` border, identical `16dp` radius, fixed order, equal minimum height, word count variance `<= 20%`, zero "recommandé" badge, zero pre-selection, and bottom caption `"Vous choisissez. Vous pouvez aussi attendre."`
- **Youth Space (`JeunesAge`, `JeunesPetit`, `Jeunes`, `JeunesRecit`, `JeunesRapport`):** Calm nocturnal `#16202C` surface (Tier 2 `82%` veiled still frame). Top bar shows **`116` pill BEFORE `1308` pill** + `Quitter`. Mandatory persistent notice `"Rien n'est gardé sur ce téléphone"`. Simple words, `18sp` on `<12` (`JeunesPetit`), full audio playback button on every block, illustrated large touch cards (`>=64dp`), screen-only `JeunesRapport` with **ZERO share buttons, ZERO PDF export, ZERO 7-day save**.
- **Decoys & Pre-Unlock (`Leurre`, `LeurreVide`, `LeurreCalc`, `Code`, `PinErreur`):** **Tier 0.** Completely detached `DecoyTheme`: stock light Notes (`#F7F6F2`, `#1C1B1F` text, plain FAB/input) and stock dark Calculator (`#0B0C0F`, circular grey/dark keys with `#1E4E9C` or neutral slate `=` key — NO orange `=` key per `UX-04`!). Zero water, zero glass, zero serif, zero `Quitter`/`1308`/`FICTIF` leaks in production decoy UI (note: hackathon `FICTIF` demo bar excluded from production decoy disguise or handled per `PRJ-06`).

---

## 3. `LivingWaterBackground` — 3-Tier Surface Rule & Fallbacks

Single reusable widget (`lib/water/living_water_background.dart`):
- **Asset Source Order:**
  1. User-supplied `assets/video/water_loop.mp4` (if placed in repo), OR
  2. Verified redistributable H.264 video (`720x1280`, `24 fps`, `8–10s` seamless loop, **no audio track**, `<= 3 MB`, optimized via `imageio_ffmpeg`), OR
  3. **Custom Flutter `FragmentShader`** (`assets/shaders/dark_water.frag`) procedural calm night lake in `#0E1217` / `#142336` / `#1E3A5F` / `#4E6884` (zero external asset license risk, `< 50 KB`, zero gold/orange/violet!).
- **Luminance & Veil Contract (`DEC-04`):**
  - Raw shader/video peak luminance MUST NOT exceed **`#4E6884` (`0.132` relative luminance)**.
  - **Tier 1 (Water Clearly Visible):** `Langue`, `Accueil1`, `Accueil2`, `Accueil3`, `Profil`, `Accueil`, `Ecoute`. Vertical `#0E1217` gradient veil: `70%` top (`0–20%`), `55%` center (`20–75%`), `70%` bottom (`75–100%`). Minimum text contrast on capped peak = **10.07:1** (`#EEEDE4`) and **4.83:1** (`#A2A6AA`).
  - **Tier 2 (Very Darkened Water or Still Frame):** Conversation, Questions, Rights, Options, Procedures, Directory, Report, Settings, Learning, Third-Party, Youth (`#16202C` tint). Uniform **`80%` `#0E1217` veil** (or static pre-rendered water frame + `80%` veil). Minimum text contrast = **13.47:1** (`#EEEDE4`) and **6.46:1** (`#A2A6AA`).
  - **Tier 3 (Solid Background, Zero Motion):** `Urgences`, `Danger`, `Suicide`, `Medical`, `Enfant`, `Colere`, `AvantAppel`, `Refus`, `QRDossier`, `Scanner` (camera + `#0E1217` frame), `Surveillance`, `LecteurEcran`, `Risque`, `BatterieFaible`, `Erreur*`, `HorsCI`, `Inactivite`, `Pause`. Solid `#0E1217`, zero shader/video controller allocated.
  - **Tier 0 (Zero Venice Style):** `Leurre`, `LeurreVide`, `LeurreCalc`, `Code`, `PinErreur`.
- **Automatic Static-Frame Fallback Triggers (tested in Phase 2 & 6):**
  1. Device RAM `<= 2 GB` (`DeviceSecurityService.getRamTier()`)
  2. Battery `< 15%` (`SOB-06`)
  3. `MediaQuery.disableAnimations` (`reduceMotion == true`)
  4. Video/shader initialization or decode error
  - Pre-decoded lightweight static frame (`assets/images/water_still.webp` or procedural `CustomPainter` night gradient) renders on frame 0 — **never a black flash**.
- **Safety Non-Interference (`ORIGINAL_REQUEST.md` §4.7):**
  - Never resets the inactivity auto-wipe timer (`SEC-07`).
  - Never intercepts hardware Volume-Down x3 (`SEC-03`).
  - Uses `mixWithOthers: true`, zero audio focus, zero `MediaSession` / lockscreen / notification player.
  - Immediately pauses on `AppLifecycleState.paused`/`inactive`; never delays `<1s` Quick Exit (`Quitter`).

---

## 4. Complete Adaptation Table — 15 Maquette Archetypes (All 107 In-Scope Screens)

*Verified sum: `3 + 2 + 11 + 4 + 2 + 7 + 2 + 11 + 5 + 9 + 4 + 12 + 8 + 11 + 16 = 107` in-scope screens (`Main` and 6 `Pro*` excluded).*

| # | Archetype & Screen IDs (Count) | Maquette Pattern -> Venice Adaptation | Water Tier | Top Bar | Primary CTA Placement | Prohibitions & Key Rules |
|---|---|---|---|---|---|---|
| **1** | **Decoy Apps (Notes & Calculator)**<br>`Leurre`, `LeurreVide`, `LeurreCalc` **(3)** | Plain stock Android Notes (`#F7F6F2` light list + `"Créer une note…"`) & stock dark Calculator (`#0B0C0F` grid). Secret code (`Leurre` title / `LeurreCalc` `=` result) unlocks app; duress code silently opens `LeurreVide`. | **Tier 0** (None) | **None** (no `Quitter`, no `1308`, no `116`, no `"Mon juriste"`) | Natural utility action (`+` Note / `=` key) | **ZERO** Venice water, glass, serif, orange (`UX-04`), violet, `Démo` boxes, or sensitive words. Must actually work as Notes & Calculator. |
| **2** | **Pre-Unlock PIN & Lockout**<br>`Code`, `PinErreur` **(2)** | Plain neutral Android security keypad (`#F2F4F7` or neutral `#12151A` stock system dialog — **neutral non-Venice**, no water, no serif). `PinErreur` shows escalating cooldown (`30s..1h`, `SEC-31`). | **Tier 0** (None) | **None** (no `Quitter`, no `1308`, no `"Mon juriste"`) | Numeric keypad (`0–9`, backspace) centered in lower half; built-in keyboard option | **ZERO** Venice water/brand/legal clues before unlock; **NO** biometrics (`SEC-32`); **NO** auto-wipe on wrong PIN (`SEC-31`). |
| **3** | **Onboarding, Language & Setup**<br>`Langue`, `Accueil1`, `Accueil2`, `Accueil3`, `Discretion`, `Apparence`, `GuideSecurite`, `TracesInstallation`, `TestAppareil`, `Telechargement`, `Profil` **(11)** | Centered `NotoSerif` hero heading + ample open water on `Langue`, `Accueil1–3`, `Profil`; airy dark cards (`#181E24`, `white 6%` border) + audio button on setup screens (`Discretion`, `Apparence`, `GuideSecurite`, `TracesInstallation`, `TestAppareil`, `Telechargement`). `Profil` shows 3 equal profile cards (`Pour moi`, `Pour une autre personne`, `J'ai moins de 18 ans`). | **Tier 1** (`Langue`, `Accueil1–3`, `Profil`); **Tier 2** (Setup screens) | Back `<-` (where applicable) + **`1308`** (also `116` on `Profil`) + **`Quitter`** | **1 primary CTA** (`#1E4E9C` + `#FFFFFF`) pinned at bottom thumb zone (e.g., `"Continuer"`, `"Plus tard"` secondary ghost/outline button beside/below) | **NO** accounts/login/signup; **NO** `Avancer (simulé)` button; `INS-06` zero permission requests during onboarding; `Apparence` default `"Notes"`. |
| **4** | **Launch Security & Device Alerts**<br>`Surveillance`, `LecteurEcran`, `Risque`, `BatterieFaible` **(4)** | Calm, high-contrast full-screen nocturnal alert layout: `#181E24` central card with clear warning icon (`#B3D0EB` or `#C42B2B` for `Risque`/`Surveillance`, **NO orange**), plain 2–3 sentence explanation, `"Écouter"` pill. | **Tier 3** (Solid `#0E1217`, NO motion) | Back/Dismiss + **`1308`** + **`Quitter`** | **1 bottom CTA** (`"Continuer"` or `"Voir le plan de sécurité"` -> `PlanSecurite` + discrete `"Continuer quand même"`) | **ZERO** water animation; **NO** orange/violet; `LecteurEcran` warns about TalkBack audio privacy without headphones (`SEC-26`); non-blocking for emergencies. |
| **5** | **Home & Side Drawer Menu**<br>`Accueil`, `Menu` **(2)** | Venice mobile flagship layout (§2.2 & §2.3): transparent top bar, persistent emergency glass strip, open center hero (`Mon juriste` + subtitle), horizontal situation chips, bottom glass input card (`Racontez ici, avec vos mots` + ivory circular mic `"Appuyez pour parler"` + image-situations button). `Menu`: `85%` `#13181D` slide-over drawer with 8 items + `"Sans compte, sans nom"`. | **Tier 1** (`Accueil`); **Opaque `#13181D` Drawer** (`Menu`) | Menu icon + **`1308`** + **`Quitter`** + persistent **Emergency Banner** | Bottom glass input card + ivory `#EEEDE4` circular mic (`48dp`) | **ZERO** Venice logo/gold/promo card/Discover/attachment paperclip/Guest/avatar/credits/chat history; `Quitter` must pass `>=10:1` over water. |
| **6** | **Voice / Text Capture, Reformulation & Consent**<br>`Ecoute`, `Clavier`, `Situations`, `Reformulation`, `Verifier`, `EnLigne`, `Soutien` **(7)** | `Ecoute`: open water + calm `#B3D0EB` wave around circular ivory mic, pause/resume/replay controls (`ECO-01`) + `"Écrire"` bottom switch (`ECO-02`). `Clavier`: dark glass editor (`4000` char counter) + built-in Ivorian keyboard (`SEC-21`, copy/autofill off). `Situations`: 2-col illustrated dark cards (`11` situations). `Reformulation`/`Verifier`: read-back summary card + `"Écouter"` + `"Oui, c'est ça"` / `"Non, je recommence"`. `EnLigne`: clear disclosure card (`[NOM DU FOURNISSEUR]`, `"Texte seulement"` toggle). `Soutien`: calm serif/sans reassurance (`"Ce qui vous arrive n'est pas de votre faute."`). | **Tier 1** (`Ecoute`); **Tier 2** (`Clavier`, `Situations`, `Reformulation`, `Verifier`, `EnLigne`, `Soutien`) | Back `<-` + **`1308`** + **`Quitter`** | **1 bottom CTA** (`#1E4E9C` `"Valider"` / `"Oui, c'est ça"` / `"Continuer"`) + discrete secondary action | **NO** system keyboard personalization/autofill/copy (`SEC-21/23`); **NO** system speech dictation (`SEC-22`); **NO** `DÉMO` bar on `Ecoute`. |
| **7** | **AI Conversation & Response**<br>`Conversation`, `Reponse` **(2)** | Airy dark chat canvas (`16dp` message spacing) over very darkened water. `Conversation` keeps bottom glass input card docked (`Racontez ici...` + mic + keyboard). `Reponse` shows `"En clair"` conditional summary (`3–4` sentences), `"Écouter"` button, certainty status badge (`#1F6E58` / `#24303D`), verbatim article preview link, and clear next-step links (`Droits`, `Options`, `Aide`). | **Tier 2** (80% veil / still frame) | Back `<-` + **`1308`** + **`Quitter`** | Docked bottom glass input (`Conversation`); **1 bottom CTA** `"Voir vos droits et options"` (`Reponse`) | Mandatory conditional wording (`DRO-03`); **NO** verdict/win odds; **NO** attachment icon; **NO** cloud conversation history (`§3.1`); copy disabled on narrative/response. |
| **8** | **Guided Question Stepper & Analysis**<br>`Question1`, `Question2`, `Question3`, `Question4`, `Question5`, `Question6`, `UnionInfo`, `QuestionLien`, `QuestionAge`, `Analyse`, `PlusieursSituations` **(11)** | Single question per screen (`22sp` `#EEEDE4`), top progress bar (`"Question X sur 6"`), `"Écouter"` pill, clean `#181E24` pictogram+label option cards (`16dp` radius). `UnionInfo`: calm non-judgmental legal note (`[Texte rédigé...]`). `Analyse`: calm circular loader + `"Recherche des textes..."` (no `DÉMO` links!). `PlusieursSituations`: clean selection cards for detected themes. | **Tier 2** (80% veil / still frame) | Back `<-` + **`1308`** (`116` before `1308` on `QuestionAge`) + **`Quitter`** | Bottom pinned **`"Je préfère ne pas répondre"`** (outline/ghost `48dp`) + **`"Faire une pause"`** (`Pause` 4-digit lock) | Max 6 questions; **NEVER** ask `"pourquoi"` or sexual body details (`QUE-07`); `ITT` thresholds & `UnionInfo` legal markers preserved; `Question2` `"Oui"` routes immediately to `Danger`. |
| **9** | **Dossier Tabbed Hub (`<nav>` 5 Tabs)**<br>`Droits`, `Options`, `Demarches`, `Aide`, `Rapport` **(5)** | Shared top scrollable segment tab bar (`Droits \| Options \| Démarches \| Aide \| Rapport`, `48dp` touch height, `#B3D0EB` active underline/pill + `#EEEDE4` text; inactive `#A2A6AA`) over Tier 2 darkened water. `Droits`: conditional summary + `"Écouter dans ma langue"` + certainty cards + `"base à jour au [date]"`. `Options`: **5 strictly equal cards** (see §2.5). `Demarches`: vertical timeline + cost/aid + deadlines. `Aide`: manual region selector + filter chips (`Tous`, `VBG`, `Social`, `Juridique`, `Santé`) + service cards (`>6 mo` flagged). `Rapport`: pseudonymized preview + disclaimer banner. | **Tier 2** (80% veil / still frame) | Back `<-` + **`1308`** (`116` + `1308` on `Aide`) + **`Quitter`** + 5-tab bar below | **1 bottom CTA** per tab (`Droits` -> `Options`; `Demarches` -> `Aide`; `Aide` -> `Rapport`; `Rapport` -> `Scanner` / `Fin`); `Options` has 5 equal tappable cards + bottom neutral reminder | **NO** GPS/location on `Aide`; **NO** unequal highlight on `Options` (`OPT-01`); **NO** plaintext PDF export on `Rapport` (`RAP-16`); copy disabled on `Rapport`; `DÉMO` base switcher removed. |
| **10** | **Legal Detail, 5-Option Details, Proofs & Safety Plan**<br>`Article`, `BaseAncienne`, `OptionDetail`, `OptionPlainte`, `OptionCivile`, `OptionAccompagnement`, `OptionInfo`, `Preuves`, `PlanSecurite` **(9)** | Editorial reading layout (`16sp` line-height `1.5`, max readable width, `16–20dp` padding): large title, `"Écouter"` pill, structured `#181E24` cards (`Avantages`, `Limites`, `Risques` for 5 options; verbatim quoted box with `#1F6E58` `"Texte conforme au Journal officiel"` or `#24303D` `"Texte à vérifier"` badge on `Article`; advisory banner on `BaseAncienne`; actionable checklists on `Preuves` & `PlanSecurite`). | **Tier 2** (80% veil / still frame) | Back `<-` + **`1308`** + **`Quitter`** | **1 bottom CTA** (`"Voir les démarches"` / `"Mon plan de sécurité"` / `"Retour"`) | **NEVER** `"portez plainte"` or `"ne portez pas plainte"`; **ZERO** invented legal articles or deadlines; **NO** orange on `BaseAncienne`. |
| **11** | **Directory, Masking & Draft Petition**<br>`Region`, `Service`, `Masquage`, `Brouillon` **(4)** | `Region`: dark search bar (`"Rechercher une ville"`, autofill/IME learning OFF) + clean radio list (`"Région choisie par vous, sans localisation"`). `Service`: verified card (`[Adresse]`, `[Horaires]`, `[Gratuité]`, `[Langues]`, `[Accessibilité]`, large-number modal button `"Numéro en grand"`, `"Écouter la fiche"`, indicative static map placeholder). `Masquage`: interactive pseudonym tag toggles (`[PERSONNE 1]`, `[LIEU 1]`) + `"Masquer tous les noms"`. `Brouillon`: Loi 2021-894 draft checkboxes + pseudonymized fields + mandatory `"BROUILLON à faire valider par un professionnel"` & `"Non relu par un professionnel du droit"` header. | **Tier 2** (80% veil / still frame) | Back `<-` + **`1308`** + **`Quitter`** | **1 bottom CTA** (`Region` -> `Aide`; `Service` -> `"Numéro en grand"` / `AvantAppel`; `Masquage` -> `Rapport`; `Brouillon` -> `Rapport`) | **ZERO** geolocation (`AID-01`); clipboard copy of service number marked sensitive + 60s auto-clear (`SEC-23`); `Brouillon` must clearly carry unreviewed watermark (`BRO-02`). |
| **12** | **QR, Camera, PDF & Session Lifecycle**<br>`Scanner`, `QRInconnu`, `Confirmer`, `QRDossier`, `PDFProtege`, `Fin`, `Efface`, `CreerCode`, `Garde`, `OuvrirDossier`, `AucunDossier`, `StatutRecu` **(12)** | `Scanner`: full dark camera viewfinder `#121826` + corner frame + `"Lampe"` toggle (ZERO `DÉMO` bar). `QRDossier`: high-contrast white QR quiet-zone card centered on solid `#0E1217` (animated fountain progress indicator). `Confirmer` / `PDFProtege`: pre-share warning (`SEC-24` WhatsApp/email traces) + 4-word diceware passphrase + `"Écouter"`. `Fin`: 3 clean action rows (`Effacer maintenant`, `Garder chiffré 7 jours`, `Transmettre`). `CreerCode` / `OuvrirDossier`: masked 6-digit PIN + optional duress code + built-in keypad + warning `"Si vous oubliez ce code..."`. `Efface` / `Garde` / `AucunDossier` / `QRInconnu` / `StatutRecu`: calm single-card outcome screens. | **Tier 3** Solid `#0E1217` (`Scanner`, `QRDossier`, `QRInconnu`, `Efface`, `AucunDossier`); **Tier 2** (`Confirmer`, `PDFProtege`, `Fin`, `CreerCode`, `Garde`, `OuvrirDossier`, `StatutRecu`) | Back `<-` + **`1308`** + **`Quitter`** | **1 bottom CTA** (`#1E4E9C` `"Confirmer"` / `"Valider"` / `"Retour à l'accueil"`, or `#C42B2B` `"Effacer maintenant"` confirmation) | **ZERO** water motion on `Scanner` & `QRDossier`; `OuvrirDossier` unknown PIN shows identical `AucunDossier` (`SEC-65`); **NO** plaintext PDF export; camera permission requested ONLY on `Scanner` (`INS-06`). |
| **13** | **Emergency Protocols & Harm Refusal**<br>`Urgences`, `Danger`, `Suicide`, `Medical`, `Enfant`, `Colere`, `AvantAppel`, `Refus` **(8)** | **Solid `#0E1217` background, ZERO motion.** High-clarity emergency cards (`#181E24` surface + `2dp #C42B2B` left/top accent border, `#FFFFFF` on `#C42B2B` direct tap-to-prepare-call buttons). `Urgences`: 1308, 116, Police (110/111/170), SAMU (185), Pompiers (180) + `"Montrez cet écran..."` (`ACS-13`). `Suicide`: persistent top `#C42B2B` `"Parler à quelqu'un maintenant"` + 1308 + 185 + `[NUMÉRO À VALIDER]`. `Medical`: minimal safe text pending `QUA-11`. `Enfant`: **116 before 1308**. `Colere`: non-judgmental de-escalation + 1308. `AvantAppel`: call-log warning + `"Afficher seulement le numéro"` + 10-min 4-digit pause code (no `"Code fictif..."` demo banner unless marked prototype). `Refus`: neutral calm refusal keeping `1308` & `Apprendre` accessible. | **Tier 3** (Solid `#0E1217`, NO motion) | Back `<-` + **`1308`** (`116` first on `Urgences`, `Enfant`) + **`Quitter`** | Top/primary `#C42B2B` call button (`AvantAppel` pre-call warning first); secondary bottom `"Continuer vers mes infos"` (`URG-08`: never blocks legal info) | **NEVER** auto-dial, auto-SMS, or share GPS; `URG-06` must not assert unreviewed 72h medical deadlines; `Suicide` never asks about means; `AvantAppel` always warns about phone call log (`URG-04`). |
| **14** | **Youth Space, Close Person, Learn & Group Listening**<br>`JeunesAge`, `JeunesPetit`, `Jeunes`, `JeunesRecit`, `JeunesRapport`, `Proche`, `AiderSansDanger`, `Apprendre`, `Fiche`, `Lexique`, `Groupe` **(11)** | **Youth (`Jeunes*`, 5 screens):** Calm `#16202C` nocturnal surface, ultra-legible `16–18sp` text, friendly thin pictograms, `"Écouter"` on every block, `"Rien n'est gardé sur ce téléphone"`. **Proche (`Proche`, `AiderSansDanger`, 2 screens):** 3rd-person phrasing + safety checklist on `#181E24` cards. **Learn (`Apprendre`, `Fiche`, `Lexique`, 3 screens):** Thematic audio/text cards + plain-language legal glossary. **Group (`Groupe`, 1 screen):** High-contrast dark audio player (`#0E1217`, oversized `24sp+` caption text, play/pause/skip `64dp` controls, zero mic recording). | **Tier 2** (`#16202C` 82% still frame on `Jeunes*`; 80% veil on `Proche`/`Apprendre`); **Tier 3** (`Groupe` solid `#0E1217`) | Back `<-` + **`116` BEFORE `1308`** (all 5 `Jeunes*` screens) / **`1308`** (`Proche`, `Apprendre`, `Groupe`) + **`Quitter`** | **1 bottom CTA** (`Jeunes` -> `JeunesRecit` -> `JeunesRapport`; `Proche` -> `AiderSansDanger`/`Clavier`; `Apprendre` -> `Fiche`) | **Youth (`JEU-*`):** Tutoiement ONLY, `116` before `1308`, **ZERO share menu, ZERO shareable PDF, ZERO 7-day save**, if caregiver is abuser never advise telling family. **Proche:** report marked `"récit rapporté par un tiers"`, no victim PII. |
| **15** | **Settings, Legal & Error / Timeout States**<br>`Reglages`, `Genre`, `ConfirmerEffacement`, `APropos`, `MentionsLegales`, `Conditions`, `Confidentialite`, `Licences`, `ErreurMicro`, `ErreurReseau`, `ErreurAucunTexte`, `ErreurLangue`, `ErreurMemoire`, `HorsCI`, `Inactivite`, `Pause` **(16)** | **Settings & Legal (`8` screens):** Venice bottom sheet (§2.4): L1 cardless list (`Reglages`), L2 grouped cards & switches (`Genre`, `APropos`, `MentionsLegales`, `Conditions`, `Confidentialite`, `Licences` incl. Gemma Terms), destructive sheet/modal (`ConfirmerEffacement` with `#C42B2B` CTA). **Errors, HorsCI & Lock (`8` screens):** Calm solid `#0E1217` centered card with icon (`#B3D0EB` / `#C42B2B`), plain explanation, `"Écouter"` button, and non-destructive recovery action (`ErreurMicro` -> `Clavier`/`Situations`; `ErreurReseau` -> continue offline; `ErreurAucunTexte` -> `Aide`/`Clavier`; `ErreurLangue` -> `Situations`/`Ecoute`; `ErreurMemoire` -> `TestAppareil`; `HorsCI` -> `1308`/consular; `Inactivite` -> `"Je suis là"` + subtle border pulse; `Pause` -> 4-digit unlock keypad). | **Bottom Sheet over Tier 2** (`Reglages`, `Genre`, `APropos`..`Licences`, `ConfirmerEffacement`); **Tier 3** Solid `#0E1217` (`Erreur*`, `HorsCI`, `Inactivite`, `Pause`) | Persistent **`1308`** + **`Quitter`** ALWAYS visible even when bottom sheet/modal is open! | **1 bottom CTA** (recovery action on errors; `#C42B2B` confirm on `ConfirmerEffacement`) | **NO** `"Profil"` entry in `Reglages`; **NO** sound/vibration on `Inactivite`; `Pause` suspends inactivity timer up to `10 min`; `Licences` includes Gemma Terms & Notice (`TEC-13`). |

---

## 5. Verification Checklist for Downstream Agents (A3, A4, A6–A11)

- [ ] Zero hardcoded hex colors, radii, or padding inside `lib/features/` (only `design_system/` tokens).
- [ ] `#1E4E9C` used ONLY as solid fill with `#FFFFFF` label (`8.00:1`); `#B3D0EB` used for dark-surface links/icons (`11.76:1`).
- [ ] `Quitter` uses Ivory Pill (`#EEEDE4` fill, `#0E1217` fg, `1.5dp #26303B` border, `48dp` touch target) at the exact same top-right coordinate on all 102 non-decoy screens.
- [ ] Zero orange, zero violet (`UX-04`), zero Venice gold across all widgets, icons, badges, and `LivingWaterBackground`.
- [ ] `LivingWaterBackground` raw highlight capped `<= #4E6884` (`0.132` rel lum), tested on `360x800`, `375x812`, `412x915`, `320dp` width, and `200%` text scale, plus all 4 fallback triggers (`<=2GB RAM`, `<15% battery`, `reduceMotion`, decode error).
- [ ] All 5 Decoy/Pre-unlock screens (`Leurre`, `LeurreVide`, `LeurreCalc`, `Code`, `PinErreur`) contain zero Venice assets/tokens.
