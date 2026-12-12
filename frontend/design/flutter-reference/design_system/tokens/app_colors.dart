import 'dart:math' as math;
import 'package:flutter/material.dart';

import 'app_palette.dart';

/// Colour roles for « Mon juriste ».
///
/// The semantic roles (canvas, text, accents…) follow the active
/// [AppPalette]: day water in light mode, night water in dark mode. The app
/// root calls [activate] whenever the effective brightness changes, then
/// rebuilds the tree, so legacy screens that read `AppColors.x` switch too.
/// New screens should prefer `AppPalette.of(context)`.
///
/// Decoy colours stay fixed: a decoy must look like a stock utility whatever
/// the theme.
///
/// Strictly forbids orange, amber, gold, and violet hues (`UX-04`).
abstract final class AppColors {
  static AppPalette _active = AppPalette.dark;

  /// The palette the getters below currently resolve to.
  static AppPalette get active => _active;

  static bool get isLight => _active.isLight;

  /// Switches every semantic role to [palette]. Returns `true` if it changed.
  static bool activate(AppPalette palette) {
    if (identical(_active, palette)) return false;
    _active = palette;
    return true;
  }

  // Canvas & Surfaces
  static Color get nightBg => _active.nightBg;
  static Color get panelBg => _active.panelBg;
  static Color get elevatedSurface => _active.elevatedSurface;
  static Color get youthSurface => _active.youthSurface;
  static Color get scannerBg => _active.scannerBg;

  // Hairlines & Glass
  static Color get surfaceLight4 => _active.surfaceLight4;
  static Color get borderHairline6 => _active.borderHairline6;
  static Color get borderInput8 => _active.borderInput8;
  static Color get glassFill => _active.glassFill;
  static Color get glassFillReinforced => _active.glassFillReinforced;
  static Color get glassOpaqueFallback => _active.glassOpaqueFallback;
  static Color get glassOpaqueBorder => _active.glassOpaqueBorder;
  static Color get scrimDark60 => _active.scrimDark60;
  static Color get chipBgDark72 => _active.chipBgDark72;

  // Text & Icons
  static Color get ivoryText => _active.ivoryText;
  static Color get secondaryText => _active.secondaryText;
  static Color get tertiaryText => _active.tertiaryText;
  static Color get iconOnIvory => _active.iconOnIvory;

  // Actions & Semantics
  static Color get primaryAction => _active.primaryAction;
  static Color get onPrimaryAction => _active.onPrimaryAction;
  static Color get linkBlue => _active.linkBlue;
  static Color get accentBlueSoft => _active.accentBlueSoft;
  static Color get accentBlueLight => _active.accentBlueLight;
  static Color get accentBlueIce => _active.accentBlueIce;
  static Color get emergencyRed => _active.emergencyRed;
  static Color get verifiedBadgeBg => _active.verifiedBadgeBg;
  static Color get advisoryBadgeBg => _active.advisoryBadgeBg;
  static Color get progressTrack => _active.progressTrack;

  // Quitter Pill (High-Contrast inverse Action Pill)
  static Color get quitterBg => _active.quitterBg;
  static Color get quitterFg => _active.quitterFg;
  static Color get quitterBorder => _active.quitterBorder;

  // Living water highlight luminance cap
  static const Color waterPeakMax = Color(0xFF4E6884);

  // Isolated Decoy Palettes (zero Venice styling, theme-independent)
  static const Color decoyNotesBg = Color(0xFFF7F6F2);
  static const Color decoyNotesCard = Color(0xFFFFFFFF);
  static const Color decoyNotesFg = Color(0xFF1C1B1F);
  static const Color decoyNotesMuted = Color(0xFF5F6368);
  static const Color decoyNotesAccent = Color(0xFF1E4E9C);
  static const Color decoyCalcBg = Color(0xFF0B0C0F);
  static const Color decoyCalcKey = Color(0xFF1C1F26);
  static const Color decoyCalcEquals = Color(0xFF1E4E9C);

  // Decoy ColorScheme fill shades (Material surface/outline slots with no
  // dedicated role above; named so `decoyNotesLight`/`decoyCalcDark` never
  // need a raw `Color(0x...)` literal).
  static const Color decoyNotesPrimaryContainer = Color(0xFFE3ECF8);
  static const Color decoyNotesOutline = Color(0xFFDADCE0);
  static const Color decoyNotesOutlineVariant = Color(0xFFE8EAED);
  static const Color decoyNotesSurfaceHigh = Color(0xFFF1F3F4);
  static const Color decoyNotesCardBorder = Color(0xFFE0E2E7);
  static const Color decoyCalcOutline = Color(0xFF2B303A);
  static const Color decoyCalcSurfaceHigh = Color(0xFF262A33);
  static const Color decoyCalcSurfaceHighest = Color(0xFF303642);
  // Decoy « Notes »: stronger card edge, readable secondary text, pastel
  // note colours (low saturation, no orange/violet).
  static const Color decoyNotesCardBorderStrong = Color(0xFFD3D7DE);
  static const Color decoyNotesSecondary = Color(0xFF4A4F57);
  static const Color decoyNotesSearchBorder = Color(0xFFD9DCE1);
  static const List<Color> decoyNoteColors = <Color>[
    Color(0xFFFFFFFF),
    Color(0xFFFFF8D6),
    Color(0xFFE6F4EA),
    Color(0xFFE3F0FB),
    Color(0xFFFCE8EC),
    Color(0xFFF1F3F4),
  ];
  static const Color decoyCalcOperatorBg = Color(0xFF243247);
  static const Color decoyCalcOperatorFg = Color(0xFF9CC7FF);
  static const Color decoyCalcClearFg = Color(0xFFFF8A80);

  static const List<Color> _decoyColors = <Color>[
    waterPeakMax,
    decoyNotesBg,
    decoyNotesCard,
    decoyNotesFg,
    decoyNotesMuted,
    decoyNotesAccent,
    decoyCalcBg,
    decoyCalcKey,
    decoyCalcEquals,
    decoyNotesPrimaryContainer,
    decoyNotesOutline,
    decoyNotesOutlineVariant,
    decoyNotesSurfaceHigh,
    decoyNotesCardBorder,
    decoyCalcOutline,
    decoyCalcSurfaceHigh,
    decoyCalcSurfaceHighest,
    decoyNotesCardBorderStrong,
    decoyNotesSecondary,
    decoyNotesSearchBorder,
    ...decoyNoteColors,
    decoyCalcOperatorBg,
    decoyCalcOperatorFg,
    decoyCalcClearFg,
  ];

  /// Every named token of both palettes plus decoys, for hue auditing.
  static List<Color> get allPaletteColors => <Color>[
    ...AppPalette.dark.allColors,
    ...AppPalette.light.allColors,
    ..._decoyColors,
  ];

  /// Returns `true` if [color] falls within the forbidden orange/amber/gold
  /// (`hue in [15°, 50°]`) or violet/purple (`hue in [260°, 310°]`) bands
  /// (`UX-04`), ignoring near-achromatic blacks/whites with negligible chroma.
  static bool hasForbiddenHue(Color color) {
    final double r = color.r;
    final double g = color.g;
    final double b = color.b;
    final double maxChannel = math.max(r, math.max(g, b));
    final double minChannel = math.min(r, math.min(g, b));
    final double chroma = maxChannel - minChannel;
    if (chroma < 0.06) {
      return false;
    }

    final HSVColor hsv = HSVColor.fromColor(color);
    final double hue = hsv.hue;
    final double saturation = hsv.saturation;

    final bool isOrangeAmberGold =
        hue >= 15.0 && hue <= 50.0 && saturation > 0.25;
    final bool isViolet = hue >= 260.0 && hue <= 310.0 && saturation > 0.20;
    return isOrangeAmberGold || isViolet;
  }

  /// Computes WCAG 2.1 relative luminance for [color] in `[0.0, 1.0]`.
  static double relativeLuminance(Color color) {
    double linearize(double channel) {
      return channel <= 0.03928
          ? channel / 12.92
          : math.pow((channel + 0.055) / 1.055, 2.4).toDouble();
    }

    final double r = linearize(color.r);
    final double g = linearize(color.g);
    final double b = linearize(color.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /// Alpha-composites [foreground] over opaque [background].
  static Color compositeOver(Color foreground, Color background) {
    final double a = foreground.a;
    if (a >= 1.0) return foreground;
    final double invA = 1.0 - a;
    return Color.from(
      alpha: 1.0,
      red: foreground.r * a + background.r * invA,
      green: foreground.g * a + background.g * invA,
      blue: foreground.b * a + background.b * invA,
    );
  }

  /// Computes the WCAG 2.1 contrast ratio between [fg] and [bg].
  ///
  /// If [fg] is translucent, it is alpha-composited over [bg] first.
  static double contrastRatio(Color fg, Color bg, {Color? over}) {
    final Color opaqueBg = bg.a < 1.0
        ? compositeOver(bg, over ?? AppPalette.dark.nightBg)
        : bg;
    final Color effectiveFg = fg.a < 1.0 ? compositeOver(fg, opaqueBg) : fg;

    final double l1 = relativeLuminance(effectiveFg);
    final double l2 = relativeLuminance(opaqueBg);
    final double lighter = math.max(l1, l2);
    final double darker = math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }
}
