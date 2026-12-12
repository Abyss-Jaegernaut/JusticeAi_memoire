# Design & Architecture Decisions Log (`DECISIONS.md`)

All design, color, contrast, typography, and Venice adaptation decisions made by Agent A2 (Directeur artistique Venice) during Phase 1 (`M1`), with exact mathematical verification and rejected alternatives.

---

## DEC-01 — Live Venice Mobile Reference Observation & Strict Asset Isolation

- **Date:** 2026-11-27
- **Decision:** Use the live mobile observations & screenshots of `https://venice.ai/chat` (redirected to `https://venice.ai/chat/agent`, `375x812` CSS px / `750x1624` `@2x`, dark theme, French locale, guest mode) saved in `docs/reference_venice/` (`01_accueil.png`, `02_menu.png`, `03_parametres.png`, `04_parametres_general.png`, `05_water_loop_frame.png`), cross-checked against Section 4 of `ORIGINAL_REQUEST.md`, while strictly prohibiting the reuse of any Venice media, video, logo, brand name, proprietary font (`aeonik`), Venice gold (`#BEA989`), promo cards, or account/guest/attachment UI.
- **Rationale:** `venice.ai/chat` and `dark-waves-loop-v2.mp4` were directly reachable on 2026-11-27T02:43Z–02:48Z. Computed CSS and luminance inspection confirmed the Section 4 tokens (`#0E1217`, `#13181D`, `#EEEDE4`, `#A2A6AA`, `#8B9095`, `rgba(0,0,0,0.2)` + `blur(19px)`, `318.8px` = `85%` drawer width, `375x796` bottom sheet with `16px` top gap, `32x18` compact switches) and revealed two critical adjustments required for « Mon juriste »: (1) Venice's promo card, attachment paperclip, and `Venice Guest` / `Inviter et gagner 10 $` / `Dossiers` / `Discussions` / `Profil` blocks must be omitted; (2) Venice's live water video (`05_water_loop_frame.png`) contains warm `#BEA989` golden specular glints up to `1.0` relative luminance that must NOT be copied and must be replaced with a cool midnight-blue/ivory `LivingWaterBackground` capped in luminance.
- **Alternatives Rejected:**
  - *Fallback-only without checking live site:* Rejected because live Playwright access succeeded cleanly (`HTTP 200`, 5 screenshots + JSON metrics recorded).
  - *Embedding Venice's `dark-waves-loop-v2.mp4` or CSS verbatim:* Rejected — violates IP/asset rules (`ORIGINAL_REQUEST.md` §4), contains golden specular glints, and uses `aeonik` proprietary font.

---

## DEC-02 — Primary Action Blue Arbitration (`#1E4E9C` vs `#125CA1`)

- **Date:** 2026-11-27
- **Decision:** Select **`#1E4E9C`** (Mon juriste maquette blue) as the primary solid action fill (`primaryAction` for primary CTA buttons and active toggle tracks) with **`#FFFFFF`** text/thumb (`8.00:1` WCAG AAA) or **`#EEEDE4`** (`6.81:1` WCAG AA+), and reserve **`#B3D0EB`** (`11.76:1` on `#0E1217`, `10.51:1` on `#181E24`) for all dark-background text links, active chip/tab indicators, and small interactive icons.
- **WCAG 2.1 Contrast Verification Matrix (calculated via relative luminance formula):**

| Foreground | Background | Ratio | WCAG AA (>=4.5:1) | WCAG AAA (>=7.0:1) | Verdict |
|---|---|---:|---|---|---|
| `#FFFFFF` | `#1E4E9C` (Maquette Blue) | **8.00:1** | PASS | PASS | Selected for solid CTAs & active switches |
| `#EEEDE4` (Ivory) | `#1E4E9C` (Maquette Blue) | **6.81:1** | PASS | Fail (AA+ OK) | Acceptable; `#FFFFFF` preferred on blue buttons |
| `#FFFFFF` | `#125CA1` (Venice Blue) | **6.84:1** | PASS | Fail | Rejected (lower contrast than `#1E4E9C`) |
| `#EEEDE4` (Ivory) | `#125CA1` (Venice Blue) | **5.82:1** | PASS | Fail | Rejected |
| `#1E4E9C` | `#0E1217` (Night bg) | **2.35:1** | FAIL | FAIL | **Forbidden** as text/thin icon on dark bg |
| `#125CA1` | `#0E1217` (Night bg) | **2.75:1** | FAIL | FAIL | **Forbidden** as text/thin icon on dark bg |
| `#1E4E9C` | `#181E24` (Elevated) | **2.10:1** | FAIL | FAIL | Must have `#FFFFFF` label inside solid fill or `1dp` light border |
| `#B3D0EB` (Link Blue) | `#0E1217` (Night bg) | **11.76:1** | PASS | PASS | Selected for links, active icons, small text on dark |
| `#B3D0EB` (Link Blue) | `#181E24` (Elevated) | **10.51:1** | PASS | PASS | Selected for links & active states on cards |
| `#EEEDE4` (Ivory) | `#0E1217` (Night bg) | **15.99:1** | PASS | PASS | Primary text on night |
| `#EEEDE4` (Ivory) | `#13181D` (Menu/Panel) | **15.19:1** | PASS | PASS | Primary text in drawer/sheets |
| `#EEEDE4` (Ivory) | `#181E24` (Elevated) | **14.30:1** | PASS | PASS | Primary text in cards |
| `#A2A6AA` (Secondary) | `#0E1217` (Night bg) | **7.67:1** | PASS | PASS | Secondary text on night |
| `#A2A6AA` (Secondary) | `#13181D` (Menu/Panel) | **7.29:1** | PASS | PASS | Secondary text in drawer/sheets |
| `#A2A6AA` (Secondary) | `#181E24` (Elevated) | **6.86:1** | PASS | Fail (AA+ OK) | Secondary text in cards |
| `#0D0C08` (Dark Icon) | `#EEEDE4` (Ivory Mic) | **16.65:1** | PASS | PASS | Main circular Speak button |
| `#FFFFFF` | `#C42B2B` (Emergency Red) | **5.63:1** | PASS | Fail (AA OK) | `1308` / `116` pills & destructive confirm |
| `#EEEDE4` | `#C42B2B` (Emergency Red) | **4.79:1** | PASS | Fail (AA OK) | `#FFFFFF` preferred on `#C42B2B` for +0.84 margin |
| `#C42B2B` | `#0E1217` (Night bg) | **3.34:1** | Fail text / PASS UI >=3:1 | — | Valid pill boundary; never use `#C42B2B` as small body text on `#0E1217` |

- **Rationale:** `#1E4E9C` beats `#125CA1` in text legibility (`8.00:1` vs `6.84:1` with white text, crossing WCAG AAA `7:1`) while preserving « Mon juriste »'s institutional blue identity. Because neither `#1E4E9C` nor `#125CA1` has `>=4.5:1` contrast directly against `#0E1217`, `#1E4E9C` is strictly confined to **solid filled buttons and active switch tracks**, while `#B3D0EB` (`11.76:1`) carries all dark-surface links and active indicators.
- **Alternatives Rejected:**
  - *`#125CA1` as primary action fill:* Rejected — drops `#FFFFFF` text from `8.00:1` (AAA) to `6.84:1` (AA only) and weakens brand continuity with « Mon juriste » without fixing dark-on-dark contrast (`2.75:1` vs `#0E1217`).
  - *Lightening primary action blue to `#3B7DDD` for direct dark-bg text:* Rejected — unrequested palette invention; `#B3D0EB` already solves dark-bg link/icon contrast at `11.76:1`.

---

## DEC-03 — High-Contrast Surface for the `Quitter` Button (Fixing Maquette Defect)

- **Date:** 2026-11-27
- **Problem Observed:** In `Mon_juriste_maquettes_final.html`, `Quitter` uses `background: #121826; color: #FFFFFF`. While internal text contrast is `17.73:1`, `#121826` vs `#0E1217` has a contrast ratio of **`1.06:1`** — making the pill boundary practically invisible on dark Venice surfaces and causing low visual salience under glare/stress (and failing `ORIGINAL_REQUEST.md` §5: *"au rendu de la maquette, il est presque invisible sur les écrans clairs. Donne-lui un fond contrasté et ajoute un test visuel"*).
- **Decision:** Render `Quitter` as a high-contrast **Ivory Action Pill**:
  - Fill: **`#EEEDE4`** (`ivoryText`)
  - Foreground (exit/close icon + bold `"Quitter"` label, `14sp` SemiBold): **`#0E1217`** (`nightBg`)
  - Outer crisp border: **`1.5dp` `#26303B`** (dark slate outline)
  - Shape & sizing: Radius `999dp`, visual pill height `36dp`, horizontal padding `12dp`, wrapped in a mandatory **`48x48dp` minimum touch zone** in the fixed top-right slot of every non-decoy in-scope screen (102/107 screens, persistent even above bottom sheets and modals).
- **Contrast Verification Across All Surfaces:**
  - Internal text/icon `#0E1217` on `#EEEDE4`: **`15.99:1`** (WCAG AAA, >2x the 7:1 target).
  - Pill fill `#EEEDE4` vs Tier 3 solid `#0E1217`: **`15.99:1`**.
  - Pill fill `#EEEDE4` vs Tier 1 brightest veiled water (`#2B3948`, capped `#4E6884` + 55% veil): **`10.07:1`** (`12.08:1` under 70% top-bar veil).
  - Pill fill `#EEEDE4` vs Tier 2 darkened water (`#1B232D`): **`13.47:1`**.
  - Pill fill `#EEEDE4` vs Youth surface (`#16202C`): **`13.99:1`**.
  - Pill border `#26303B` if ever rendered over a light fallback (`#F2F4F7`): **`12.15:1`**.
- **Alternatives Rejected:**
  - *Dark slate pill (`#26303B` fill / `#EEEDE4` text):* Internal text is `11.39:1`, **but** pill-to-`#0E1217` edge contrast is only **`1.40:1`** — fails WCAG 1.4.11 UI component boundary (`3:1`) and still blends into dark water.
  - *Red pill (`#C42B2B` fill / `#FFFFFF` text):* Rejected — `#C42B2B` is strictly reserved for emergencies (`1308`, `116`) and destructive data-wipe actions (`UX` safety rule: `Quitter` sits directly next to `1308` in the top bar and must never be confused with calling `1308`).
  - *Text-only button without background fill:* Rejected — fails quick-glance recognition under panic (`SEC-01`, `<1s` exit).

---

## DEC-04 — `LivingWaterBackground` Peak Luminance Cap & 3-Tier Veil Rules

- **Date:** 2026-11-27
- **Empirical Finding:** Frame sampling of Venice's `dark-waves-loop-v2.mp4` (`8.63s`, `24 fps`, 17 frames at `2 fps`) measured `mean_relative_luminance = 0.023`, `p99_relative_luminance = 0.1237` (`~rgb(100,100,100)`), and isolated specular peak `1.000` (`rgb(255,255,255)`). Computing WCAG 2.1 contrast against a `1.0` specular pixel with a `40%` `#0E1217` veil yields only **`2.22:1`** for `#EEEDE4` and **`1.07:1`** for `#A2A6AA` (FAIL).
- **Decision:**
  1. **Luminance Cap on Water Source:** Whether implemented via `FragmentShader` (primary candidate) or a newly authored/licensed `water_loop.mp4`, raw pixel values BEFORE the veil MUST be tone-mapped/clamped to **`<= #4E6884`** (relative luminance **`<= 0.1319`**, matching Venice's calm p99 without white spikes) and use **only midnight-blue and cool ivory** hues (zero warm gold, zero orange, zero violet).
  2. **3-Tier Surface & Veil Rules:**
     - **Tier 1 — Water Clearly Visible** (`Langue`, `Accueil1–3`, `Profil`, `Accueil`, `Ecoute`): Vertical `#0E1217` dark veil gradient (**70% opacity** top `0–20%`, **55% opacity** center `20–75%`, **70% opacity** bottom `75–100%`). Worst-case contrast on capped `#4E6884` highlight: `#EEEDE4` = **`10.07:1`** (center) / **`12.08:1`** (top/bottom); `#A2A6AA` = **`4.83:1`** (center) / **`5.79:1`** (top/bottom); `#B3D0EB` = **`7.40:1`** / **`8.88:1`**. Over glass (`20%` black), `#EEEDE4` rises to **`11.83:1`** and `#A2A6AA` to **`5.68:1`**.
     - **Tier 2 — Very Darkened Water or Still Frame** (Conversation, Guided Questions, Rights, Legal Articles, Options, Procedures, Directory, Report, Settings, Learning, Third-Party): Uniform **80% `#0E1217`** veil (or static extracted water frame + 80% veil). Worst-case contrast on capped `#4E6884`: `#EEEDE4` = **`13.47:1`**, `#A2A6AA` = **`6.46:1`**, `#B3D0EB` = **`9.91:1`**.
     - **Tier 3 — Solid Background, Zero Motion** (`Urgences`, `Danger`, `Suicide`, `Medical`, `Enfant`, `Colere`, `AvantAppel`, `Refus`, `QRDossier`, `Scanner`, `Surveillance`, `LecteurEcran`, `Risque`, `BatterieFaible`, error/timeout/lock screens `Erreur*`, `HorsCI`, `Inactivite`, `Pause`): Solid `#0E1217` (camera feed for `Scanner` behind dark overlay `#121826` / `#0E1217` frame). Zero video, zero shader animation.
     - **Tier 0 — Android-Native Decoy Isolation** (`Leurre`, `LeurreVide`, `LeurreCalc`, `Code`, `PinErreur`): **ZERO** `LivingWaterBackground` widget in the widget tree at all.
- **Alternatives Rejected:**
  - *Single uniform 40% veil with unclamped highlights:* Rejected — fails WCAG 2.1 AA (`2.22:1` on peak speculars, `4.04:1` for `#A2A6AA` on p99).
  - *Pure solid `#0E1217` on all screens:* Rejected — loses the calming Venice mobile identity required by `ORIGINAL_REQUEST.md` §4.

---

## DEC-05 — Strict Prohibition of Orange, Violet (`UX-04`), and Venice Gold

- **Date:** 2026-11-27
- **Decision:** Ban all orange (`#FF*`, amber, warm warning yellows-orange), all violet/purple, and Venice's warm gold (`#BEA989` / amber glints) across tokens, water shader/video, illustrations, badges, and charts.
- **Semantic Mapping Without Forbidden Hues:**
  - **Danger / Emergency / Destructive:** `#C42B2B` + icon + explicit text label.
  - **Advisory / Caution / "À vérifier" / "Base pas à jour":** Soft Ivory-Slate outline badge (`#1E2630` fill, `1dp #B3D0EB` border, `#EEEDE4` text + warning/info icon) or `#EEEDE4` pill with icon — **never** amber/orange!
  - **Verified / "Texte conforme au Journal officiel" / Completed:** `#1F6E58` (`#FFFFFF` text = `6.10:1` AA) + check icon + label `"Texte conforme au Journal officiel"` for verified badges, and `#24303D` (`#B3D0EB` border + `#EEEDE4` text = `11.42:1` AAA) + info icon + label for `"À vérifier"`, with zero orange, zero amber, zero violet, zero gold, and never relying on color alone.
- **Alternatives Rejected:**
  - *Amber/orange warning banners (standard Material/maquette pattern):* Explicitly forbidden by Cahier `UX-04` and `ORIGINAL_REQUEST.md` §4.5.

---

## DEC-06 — Typography, Local Language Glyphs (`UX-01`), and Radii Alignment

- **Date:** 2026-11-27
- **Decision:**
  1. Bundle **`NotoSans`** (Regular 400, Medium 500, SemiBold 600, Bold 700) for all UI and body text, and **`NotoSerif`** (Regular 400, SemiBold 600) for hero welcome headings (`Langue`, `Accueil1–3`, `Accueil`, `Profil`) under SIL Open Font License (OFL), loaded 100% from `assets/fonts/` (zero runtime network fetch).
  2. Before finalizing font assets in Phase 2, A3 must run a glyph-coverage verification check for **`ɛ` (`U+025B`), `ɔ` (`U+0254`), `ŋ` (`U+014B`), `Ɛ`, `Ɔ`, `Ŋ`**, and combining acute/grave/tilde/nasal tone diacritics (`U+0300`, `U+0301`, `U+0302`, `U+0303`, `U+0304`, `U+030C`) for Dioula, Baoulé, and Wolof (`UX-01`).
  3. Adopt **`28dp` (compact) to `32dp` (standard)** border radius for the bottom glass input card per `ORIGINAL_REQUEST.md` §4.6 (noting live Venice web uses `48px` pill-like input box, which would look oversized on 320dp–360dp Android phones).
- **Alternatives Rejected:**
  - *System Roboto default:* Rejected — fails the calm editorial contrast of Venice hero headings and lacks guaranteed consistent rendering across Tecno/Infinix/itel Android 8+ ROMs.
  - *`google_fonts` runtime HTTP download:* Rejected — forbidden by offline-first (`SOB-01`) and zero-network-trace rules.

---

## DEC-07 — Iconography Family

- **Date:** 2026-11-27
- **Decision:** Use a single thin-stroke open-source icon family across all 102 Venice-styled app screens: **`Material Symbols Outlined`** (bundled offline font at `weight: 300`, `grade: 0`, `opticalSize: 24`, `1.5dp` visual stroke weight) OR **`lucide_icons_flutter`** (MIT/ISC license, uniform `1.5–1.75dp` stroke). Final package choice locked by A3 in M2 depending on Flutter 3.44.2 compatibility and APK footprint (`<= 60–80 MB`), while strictly excluding filled-heavy default Material icons and any Venice brand icons. Decoy screens (`Leurre`, `LeurreCalc`) use plain standard Android-style vector shapes indistinguishable from stock utilities.
- **Alternatives Rejected:**
  - *Mixing Material Icons Filled + Cupertino + custom SVGs:* Rejected — breaks visual coherence (`ORIGINAL_REQUEST.md` §4.6: *"Icônes au trait fin, une seule famille sous licence libre"*).

---

## DEC-08 — Glassmorphism Performance & Low-End Device Fallbacks (`SOB-05`, `SOB-06`)

- **Date:** 2026-11-27
- **Decision:**
  - Restrict `BackdropFilter(ImageFilter.blur(sigmaX: 19, sigmaY: 19))` strictly to **fixed/docked non-scrolling surfaces**: Home bottom input card (`Accueil`), Home horizontal chip bar (if static row), and floating emergency banner (`ACC-02`).
  - **NEVER** place `BackdropFilter` inside `ListView`, `GridView`, `CustomScrollView`, or scrolling message/rights/directory lists. Scrollable cards use opaque/semi-opaque `#181E24` (`elevatedSurface`) or `rgba(255,255,255,0.04)` over `#0E1217`/`#13181D` with `1dp` `rgba(255,255,255,0.06)` border (matching Venice's measured `04_parametres_general.png` cards!).
  - On weak devices (`<= 2 GB RAM`), `< 15%` battery, `MediaQuery.disableAnimations` (`reduceMotion`), or video/shader decode failure: `LivingWaterBackground` switches immediately to the **static pre-rendered water frame** (zero screen black flash) and `GlassSurface` automatically falls back from `BackdropFilter` to an opaque `#151B22` surface (`1dp` `#252E39` border).
- **Alternatives Rejected:**
  - *Blurred glass cards inside scrollable lists:* Rejected — causes severe jank and GPU thermal throttling on Android 8 `armeabi-v7a` 2 GB RAM devices (`TEC-19`, `SOB-05`).

---

## DEC-09 — Youth Space (`<18`) Visual & Safety Differentiation

- **Date:** 2026-11-27
- **Decision:** Adapt the maquette's `#F2F6FD` Youth Space into a **softer, ultra-legible nocturnal calm variant** (`#16202C` base surface with Tier 2 calmed still water at `82%` veil, `18sp` minimum body text on `JeunesPetit` `<12` with `<=8` words/sentence, simplified supportive pictograms, **`116` pill strictly BEFORE `1308` pill** in the top bar, zero share buttons, zero PDF export, zero 7-day save).
- **Contrast Verification:** `#EEEDE4` on `#16202C` = **`13.99:1`**; `#B3D0EB` on `#16202C` = **`10.29:1`**; `#A2A6AA` on `#16202C` = **`6.71:1`**; `Quitter` (`#EEEDE4`) vs `#16202C` = **`13.99:1`**.
- **Alternatives Rejected:**
  - *Keeping `#F2F6FD` bright white/blue background for Youth only:* Rejected — creates a jarring brightness flash when switching from `Profil` or `QuestionAge` and breaks visual cohesion (`ORIGINAL_REQUEST.md` §4 & §5: *"Même ambiance, mais plus douce et très lisible"*).

---

## DEC-10 — Complete Isolation of Decoys & Pre-Unlock Screens

- **Date:** 2026-11-27
- **Decision:** `Leurre` (Notes, `#F7F6F2` light Android note-taking UI), `LeurreVide` (empty/duress Notes `#F7F6F2`), `LeurreCalc` (Calculator `#0B0C0F` dark numeric keypad), `Code` (plain neutral PIN keypad before unlock), and `PinErreur` (plain neutral lockout timer) MUST NOT import `LivingWaterBackground`, `NotoSerif`, `GlassSurface`, `Quitter`, `1308`, `116`, or any « Mon juriste » color token or copy. They use a separate `DecoyTheme` mimicking ordinary Android utilities (Tecno/Infinix/itel/Samsung neutral patterns without any vendor trademark).
- **Rationale:** Physical shoulder-surfing safety (`SEC-08`, `SEC-12`, `ORIGINAL_REQUEST.md` §4.7): anyone glancing at the phone before the secret code is entered must see an ordinary Notes or Calculator app, with zero hint of dark water or legal aid.
- **Alternatives Rejected:**
  - *Styling `Code` or `LeurreCalc` with Venice dark water:* Rejected — critical security violation (`ORIGINAL_REQUEST.md` §4.7).

---

## DEC-11 — Flutter Packages, State Management, Router, Thin-Stroke Icons & Static Noto Fonts

- **Date:** 2026-11-27
- **Decision:**
  1. **State Management:** Use **`flutter_riverpod: ^3.4.3`** (MIT, zero trackers, plain `NotifierProvider` / `AsyncNotifierProvider` / `Provider` without `build_runner` fragility) as the sole state management solution.
  2. **Declarative Router:** Use **`go_router: ^18.0.1`** (BSD-3-Clause, official Flutter team router matching Flutter `3.44.2` / Dart `3.12.2`) with neutral numeric/safe paths (`/notes`, `/calc`, `/lock`, `/lock-wait`, `/notes-empty`, `/home`, `/drawer`, `/settings`, `/r/007`..`/r/108`) and `/dev-gallery` strictly gated behind `if (!kReleaseMode)`.
  3. **Iconography (`DEC-07` finalized):** Use **`flutter_lucide: ^1.41.0`** (resolved `1.81.0`, MIT, zero transitive dependencies, single `lucide.ttf` font tree-shaken to `1,304` bytes in release) as the **sole** UI icon family across the app. Keep `uses-material-design: true` in `pubspec.yaml` because `flutter_lucide` itself declares `uses-material-design: true` and Material internal widgets reference `MaterialIcons` at compile time; Flutter's release icon tree-shaker reduces `MaterialIcons-Regular.otf` by `99.9%` (`1,645,184` -> `1,096` bytes), avoiding `uses-material-design` build warnings with negligible (`< 1 KB`) release APK impact while forbidding `Icons.*` in feature/design-system code.
  4. **Typography (`DEC-06` finalized):** Bundle the **7 static hinted TTFs** (`NotoSans` 400/500/600/700 + `NotoSerif` 400/600/700, `4,697,100` bytes = `4.48 MB`, SIL OFL 1.1) from `notofonts/notofonts.github.io`, verified via `scripts/verify_fonts.py` (`0` missing glyphs across `ɛ ɔ ŋ Ɛ Ɔ Ŋ`, combining tone marks `U+0300..U+0304, U+030C`, and French accents, with `GSUB` + `GPOS` `kern`/`mark`/`mkmk`).
- **Alternatives Rejected:**
  - *`provider` (`6.1.5+1`):* Rejected — couples state access to `BuildContext`, making background inactivity/quick-exit controllers and `ProviderScope(overrides: ...)` DI tests less clean.
  - *`material_symbols_icons` (`35.3 MB` archive) / `lucide_icons_flutter` (`10.95 MB` archive):* Rejected — larger footprint without functional benefit over `flutter_lucide` (`856 KB` raw, tree-shaken in release).
  - *Variable `[wdth,wght].ttf` Noto fonts:* Rejected — static hinted TTFs guarantee exact weight rendering on Android 8 `armeabi-v7a` ROMs without relying on variable axis interpolation.

---

## DEC-12 — `LivingWaterBackground` Engine (`FragmentShader` Primary + `WaterStillLayer` Fallback)

- **Date:** 2026-11-27
- **Decision:** Implement `LivingWaterBackground` using a custom GLSL **`FragmentShader`** (`assets/shaders/living_water.frag`, `< 5 KB`) as the primary animated water engine paired with a synchronous **`WaterStillLayer`** frame-0 fallback, instead of bundling a generated `water_loop.mp4` via `video_player`.
- **Rationale:**
  1. **APK Weight & Android 8 `armeabi-v7a` Reliability:** Avoids adding `6–9 MB` (MP4 + Media3/ExoPlayer native libs) and avoids hardware H.264 decoder quirks or initial black frames on 2 GB RAM Tecno/Infinix devices.
  2. **Safety & Non-Interference:** Pure GPU `CustomPaint` introduces zero audio pipeline, zero `AudioFocus`, zero `MediaSession`, and zero lockscreen media controls; `Ticker.stop()` + `dispose()` runs synchronously in `< 1 ms` for Quick Exit (`SEC-01`) and never intercepts 3x Volume-Down (`SEC-03`) or extends `InactivityController` (`SEC-07`).
  3. **Strict Color & Luminance Cap (`DEC-04`, `DEC-05`):** Shader output is mathematically clamped in GLSL between `#0E1217` and `#4E6884` (`max_relative_luminance <= 0.1319`), guaranteeing zero orange/gold/violet specular glints.
  4. **4 Automatic Static Fallbacks:** Switches to `WaterStillLayer` automatically on `isLowRam2Gb`, `isLowBattery15`, `reduceMotion`, or `shaderLoadFailed` (plus `Tier 3` solid `#0E1217` and `Tier 0` complete absence on decoys/PIN).
- **Alternatives Rejected:**
  - *Synthesizing and embedding `water_loop.mp4` via `video_player`:* Rejected — heavier APK, async controller disposal latency during `< 1s` Quick Exit, and Media3 lockscreen/audio-focus surface area.

---

## DEC-13 — Android Hardening, Neutral Identity & Runtime Permission Policy

- **Date:** 2026-11-27
- **Decision:**
  1. **SDK & ABI Targets:** Set `minSdk = 26` (Android 8.0+ per Prompt §6 & `TEC-19`), `compileSdk = flutter.compileSdkVersion` (`36`), `targetSdk = flutter.targetSdkVersion` (`36`), `JavaVersion.VERSION_17`, building all default ABIs (`armeabi-v7a`, `arm64-v8a`, `x86_64`).
  2. **100% Neutral Identity (`SEC-16`, `SEC-19`, `SEC-54`, `SEC-61`):** Package `org.carnet.notes`, Flutter project `notes`, launcher label `Notes`, custom neutral mipmap icons (`ic_launcher.png` + 4 disguise aliases), zero Flutter branding in `LaunchTheme`, and zero sensitive words (`juriste`, `vbg`, `droit`, `femme`, `violence`) anywhere in `android/` or `pubspec.yaml`.
  3. **Hardening & Privacy (`SEC-14`, `SEC-15`, `SEC-25`, `SEC-08`, `SEC-53`):** Enable `FLAG_SECURE` + `setRecentsScreenshotEnabled(false)` (API 33+) on `MainActivity`, set `allowBackup="false"`, `fullBackupContent="false"`, `dataExtractionRules.xml` (excluding `root`, `file`, `database`, `sharedpref`, `external`), `usesCleartextTraffic="false"`, and declare 5 `<activity-alias>` entries (`.AliasNotes` enabled by default; `.AliasNotesVocales`, `.AliasCours`, `.AliasCalculatrice`, `.AliasMeteo` disabled by default).
  4. **Permissions (`INS-06`, `SEC-12`, `SEC-30`):** Declare **only `INTERNET`** in `AndroidManifest.xml` during M2 (zero install-time prompts; `RECORD_AUDIO` and `CAMERA` will only be added when real native audio/camera plugins are integrated and requested strictly at runtime on Speak/Scan). Never request location, contacts, SMS, call log, shared storage, or `POST_NOTIFICATIONS`.
  5. **Native Bridge (`org.carnet.notes/security` & `org.carnet.notes/security_events`):** Implement genuine Kotlin handlers in `MainActivity.kt` for `triggerQuickExit` (`finishAndRemoveTask()` + clipboard clear), `setLauncherAlias`/`getActiveLauncherAlias`, `isScreenReaderActive`, `getInstalledAccessibilityServices`, `isDeveloperModeOrDebug`, `getDeviceTelemetry` (RAM, battery, free storage, headphones), `copySensitiveToClipboard` (`EXTRA_IS_SENSITIVE` on API 33+), `clearClipboard`, `setVolumeDownExitEnabled` (3x Vol-Down `< 1s` without intercepting Vol-Up+Vol-Down), and `onStop`/`onUserLeaveHint` background lock signals.
- **Alternatives Rejected:**
  - *`minSdk = 24`:* Rejected — Prompt §6 requires Android 8.0+ (`API 26`), and API 26 unlocks `importantForAutofill` / cleaner adaptive/security APIs without API 24–25 workarounds.
  - *Pre-declaring `RECORD_AUDIO`/`CAMERA` in M2 before native plugins exist:* Rejected — declaring unused permissions weakens static privacy verifiability.
