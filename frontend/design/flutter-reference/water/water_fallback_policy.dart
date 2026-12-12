/// Reasons why [LivingWaterBackground] uses its static still-frame layer
/// instead of running the animated fragment shader.
enum WaterFallbackReason {
  /// No fallback trigger is active; shader animation is permitted.
  none,

  /// Device has `<= 2 GB` RAM (`SOB-05`).
  lowRam2Gb,

  /// Device battery is `< 15%` (`SOB-06`).
  lowBattery15,

  /// System or override `reduceMotion` / `disableAnimations` is active.
  reduceMotion,

  /// Fragment shader loading or rendering failed gracefully.
  shaderLoadFailed,
}

/// Pure, unit-testable policy deciding whether [LivingWaterBackground] must
/// render the zero-motion static water layer instead of animating.
abstract final class WaterFallbackPolicy {
  /// Returns `true` if ANY of the four fallback triggers is active.
  static bool shouldUseStillFrame({
    required bool isLowRam2Gb,
    required bool isLowBattery15,
    required bool reduceMotion,
    required bool shaderLoadFailed,
  }) {
    return isLowRam2Gb || isLowBattery15 || reduceMotion || shaderLoadFailed;
  }

  /// Returns the highest-priority active [WaterFallbackReason], or
  /// [WaterFallbackReason.none] when animated playback is allowed.
  static WaterFallbackReason resolveReason({
    required bool isLowRam2Gb,
    required bool isLowBattery15,
    required bool reduceMotion,
    required bool shaderLoadFailed,
  }) {
    if (isLowRam2Gb) return WaterFallbackReason.lowRam2Gb;
    if (isLowBattery15) return WaterFallbackReason.lowBattery15;
    if (reduceMotion) return WaterFallbackReason.reduceMotion;
    if (shaderLoadFailed) return WaterFallbackReason.shaderLoadFailed;
    return WaterFallbackReason.none;
  }

  /// Returns all currently active [WaterFallbackReason] triggers.
  static Set<WaterFallbackReason> activeReasons({
    required bool isLowRam2Gb,
    required bool isLowBattery15,
    required bool reduceMotion,
    required bool shaderLoadFailed,
  }) {
    return {
      if (isLowRam2Gb) WaterFallbackReason.lowRam2Gb,
      if (isLowBattery15) WaterFallbackReason.lowBattery15,
      if (reduceMotion) WaterFallbackReason.reduceMotion,
      if (shaderLoadFailed) WaterFallbackReason.shaderLoadFailed,
    };
  }
}
