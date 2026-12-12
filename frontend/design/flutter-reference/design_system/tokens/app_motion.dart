import 'package:flutter/widgets.dart';

/// Motion durations and reduce-motion helpers.
abstract final class AppDurations {
  static const Duration routeFadeSlide = Duration(milliseconds: 220);
  static const Duration drawerSlide = Duration(milliseconds: 260);
  static const Duration sheetRise = Duration(milliseconds: 280);
  static const Duration sheetInnerSlide = Duration(milliseconds: 220);
  static const Duration micWaveCycle = Duration(milliseconds: 2400);
  static const Duration reducedCrossfade = Duration(milliseconds: 120);
}

abstract final class AppMotion {
  static const Duration routeFadeSlide = AppDurations.routeFadeSlide;
  static const Duration drawerSlide = AppDurations.drawerSlide;
  static const Duration sheetRise = AppDurations.sheetRise;
  static const Duration sheetInnerSlide = AppDurations.sheetInnerSlide;
  static const Duration micWaveCycle = AppDurations.micWaveCycle;
  static const Duration reducedCrossfade = AppDurations.reducedCrossfade;

  static const Curve defaultCurve = Curves.easeOutCubic;

  /// Resolves [normal] to [reducedCrossfade] when `disableAnimations` is active.
  static Duration resolve(BuildContext context, Duration normal) {
    return MediaQuery.disableAnimationsOf(context) ? reducedCrossfade : normal;
  }
}
