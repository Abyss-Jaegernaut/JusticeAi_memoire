import 'package:flutter/material.dart';

/// Semantic colour roles for « Mon juriste », in a light (day water) and a
/// dark (night water) variant.
///
/// New screens read it with `AppPalette.of(context)`. Legacy screens read the
/// same roles through the `AppColors` getters, which follow the active palette.
@immutable
class AppPalette extends ThemeExtension<AppPalette> {
  const AppPalette({
    required this.brightness,
    required this.nightBg,
    required this.panelBg,
    required this.elevatedSurface,
    required this.youthSurface,
    required this.scannerBg,
    required this.surfaceLight4,
    required this.borderHairline6,
    required this.borderInput8,
    required this.glassFill,
    required this.glassFillReinforced,
    required this.glassOpaqueFallback,
    required this.glassOpaqueBorder,
    required this.scrimDark60,
    required this.chipBgDark72,
    required this.ivoryText,
    required this.secondaryText,
    required this.tertiaryText,
    required this.iconOnIvory,
    required this.primaryAction,
    required this.onPrimaryAction,
    required this.linkBlue,
    required this.accentBlueSoft,
    required this.accentBlueLight,
    required this.accentBlueIce,
    required this.emergencyRed,
    required this.verifiedBadgeBg,
    required this.advisoryBadgeBg,
    required this.progressTrack,
    required this.quitterBg,
    required this.quitterFg,
    required this.quitterBorder,
  });

  final Brightness brightness;

  /// Page canvas behind everything.
  final Color nightBg;

  /// Sheets, drawers, side panels.
  final Color panelBg;

  /// Cards, raised rows and secondary buttons: translucent « liquid glass »
  /// fill over the living-water background.
  final Color elevatedSurface;
  final Color youthSurface;
  final Color scannerBg;

  final Color surfaceLight4;
  final Color borderHairline6;
  final Color borderInput8;
  final Color glassFill;
  final Color glassFillReinforced;
  final Color glassOpaqueFallback;
  final Color glassOpaqueBorder;
  final Color scrimDark60;
  final Color chipBgDark72;

  /// Main text and icons.
  final Color ivoryText;
  final Color secondaryText;
  final Color tertiaryText;

  /// Icon drawn on top of a [quitterBg] pill.
  final Color iconOnIvory;

  final Color primaryAction;
  final Color onPrimaryAction;

  /// Accent text, links and active icons.
  final Color linkBlue;
  final Color accentBlueSoft;
  final Color accentBlueLight;
  final Color accentBlueIce;
  final Color emergencyRed;
  final Color verifiedBadgeBg;
  final Color advisoryBadgeBg;
  final Color progressTrack;

  /// High-contrast « Quitter » pill (inverse of the canvas).
  final Color quitterBg;
  final Color quitterFg;
  final Color quitterBorder;

  bool get isLight => brightness == Brightness.light;

  /// Night water (the original Venice palette).
  static const AppPalette dark = AppPalette(
    brightness: Brightness.dark,
    nightBg: Color(0xFF0E1217),
    panelBg: Color(0xFF13181D),
    elevatedSurface: Color(0xB810161F),
    youthSurface: Color(0xFF16202C),
    scannerBg: Color(0xFF121826),
    surfaceLight4: Color(0x14FFFFFF),
    borderHairline6: Color(0x1FFFFFFF),
    borderInput8: Color(0x24FFFFFF),
    glassFill: Color(0xB010161F),
    glassFillReinforced: Color(0xCC10161F),
    glassOpaqueFallback: Color(0xFF151B22),
    glassOpaqueBorder: Color(0xFF252E39),
    scrimDark60: Color(0x99000000),
    chipBgDark72: Color(0xCC0E1217),
    ivoryText: Color(0xFFF4F3EC),
    secondaryText: Color(0xFFC8D0DA),
    tertiaryText: Color(0xFFA8B3C0),
    iconOnIvory: Color(0xFF0D0C08),
    primaryAction: Color(0xFF1E4E9C),
    onPrimaryAction: Color(0xFFFFFFFF),
    linkBlue: Color(0xFF9AC5FF),
    accentBlueSoft: Color(0xFF6BA3F7),
    accentBlueLight: Color(0xFFA8C8FF),
    accentBlueIce: Color(0xFFC8DEFF),
    emergencyRed: Color(0xFFC42B2B),
    verifiedBadgeBg: Color(0xFF1F6E58),
    advisoryBadgeBg: Color(0xFF24303D),
    progressTrack: Color(0xFF232C37),
    quitterBg: Color(0xFFEEEDE4),
    quitterFg: Color(0xFF0E1217),
    quitterBorder: Color(0xFF26303B),
  );

  /// Day water (sunlit wall over clear water, `day_water.mp4`).
  ///
  /// Every text role keeps WCAG AA (≥ 4.5:1) on [nightBg] and on white cards.
  static const AppPalette light = AppPalette(
    brightness: Brightness.light,
    nightBg: Color(0xFFFFFFFF),
    panelBg: Color(0xFFFFFFFF),
    elevatedSurface: Color(0xCCFFFFFF),
    youthSurface: Color(0xFFF4F7FA),
    scannerBg: Color(0xFF121826),
    surfaceLight4: Color(0x0A000000),
    borderHairline6: Color(0x17000000),
    borderInput8: Color(0x24000000),
    glassFill: Color(0xD9FFFFFF),
    glassFillReinforced: Color(0xF2FFFFFF),
    glassOpaqueFallback: Color(0xFFFFFFFF),
    glassOpaqueBorder: Color(0xFFE2E6EC),
    scrimDark60: Color(0x66000000),
    chipBgDark72: Color(0xF2FFFFFF),
    ivoryText: Color(0xFF11161C),
    secondaryText: Color(0xFF2F3742),
    tertiaryText: Color(0xFF454E5A),
    iconOnIvory: Color(0xFFFFFFFF),
    primaryAction: Color(0xFF1E4E9C),
    onPrimaryAction: Color(0xFFFFFFFF),
    linkBlue: Color(0xFF1E4E9C),
    accentBlueSoft: Color(0xFF2F64B8),
    accentBlueLight: Color(0xFF2A5AA8),
    accentBlueIce: Color(0xFF1E4E9C),
    emergencyRed: Color(0xFFB3261E),
    verifiedBadgeBg: Color(0xFF1F6E58),
    advisoryBadgeBg: Color(0xFFE3ECF8),
    progressTrack: Color(0xFFE2E6EC),
    quitterBg: Color(0xFF1A1F26),
    quitterFg: Color(0xFFFFFFFF),
    quitterBorder: Color(0xFF1A1F26),
  );

  static AppPalette of(BuildContext context) =>
      Theme.of(context).extension<AppPalette>() ?? dark;

  static AppPalette forBrightness(Brightness brightness) =>
      brightness == Brightness.light ? light : dark;

  List<Color> get allColors => <Color>[
    nightBg,
    panelBg,
    elevatedSurface,
    youthSurface,
    scannerBg,
    surfaceLight4,
    borderHairline6,
    borderInput8,
    glassFill,
    glassFillReinforced,
    glassOpaqueFallback,
    glassOpaqueBorder,
    scrimDark60,
    chipBgDark72,
    ivoryText,
    secondaryText,
    tertiaryText,
    iconOnIvory,
    primaryAction,
    onPrimaryAction,
    linkBlue,
    accentBlueSoft,
    accentBlueLight,
    accentBlueIce,
    emergencyRed,
    verifiedBadgeBg,
    advisoryBadgeBg,
    progressTrack,
    quitterBg,
    quitterFg,
    quitterBorder,
  ];

  @override
  AppPalette copyWith() => this;

  @override
  AppPalette lerp(covariant AppPalette? other, double t) {
    if (other == null) return this;
    return t < 0.5 ? this : other;
  }
}
