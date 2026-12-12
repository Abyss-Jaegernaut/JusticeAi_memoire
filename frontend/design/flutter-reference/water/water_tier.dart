/// Surface rendering tier for [LivingWaterBackground].
///
/// Follows the 3-tier veil rule plus decoy isolation and calm youth surface
/// defined in `DESIGN.md` §3, `DECISIONS.md` DEC-04, DEC-09, and DEC-10.
enum WaterTier {
  /// Decoy and pre-unlock screens (`Leurre`, `LeurreVide`, `LeurreCalc`,
  /// `Code`, `PinErreur`). Renders only the child widget with zero water,
  /// zero veil, zero shader, and zero ticker allocation.
  tier0,

  /// Open water hero screens (`Langue`, `Accueil1–3`, `Profil`, `Accueil`,
  /// `Ecoute`). Animated shader (or instant [WaterStillLayer] fallback) with
  /// a multi-zone `#0E1217` vertical veil (`70%` top, `55%` center, `70%` bottom).
  tier1,

  /// Content, questions, dossier, and settings screens. Animated shader (or
  /// instant [WaterStillLayer] fallback) with a uniform `80%` `#0E1217` veil.
  tier2,

  /// Youth space (`Jeunes*`). Calmed static [WaterStillLayer] with an `82%`
  /// `#16202C` veil and zero jarring motion.
  tier2Youth,

  /// Emergency, alert, error, scanner, QR, and timeout/lock screens. Solid
  /// `#0E1217` background with zero motion, zero shader, and zero ticker.
  tier3,
}
