import 'dart:ui';

import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';

/// Translucent Venice glass surface with automatic opaque fallback
/// when `forceOpaque` or `MediaQuery.disableAnimations` is active (`DEC-08`).
///
/// Must NOT be placed inside scrolling list items (`ListView` / `GridView`).
class GlassSurface extends StatelessWidget {
  const GlassSurface({
    super.key,
    required this.child,
    this.borderRadius = AppRadii.card,
    this.padding,
    this.reinforced = false,
    this.borderColor,
    this.forceOpaque = false,
  });

  final Widget child;
  final double borderRadius;
  final EdgeInsetsGeometry? padding;
  final bool reinforced;
  final Color? borderColor;
  final bool forceOpaque;

  @override
  Widget build(BuildContext context) {
    final bool useOpaque =
        forceOpaque || MediaQuery.disableAnimationsOf(context);
    final BorderRadius radius = BorderRadius.circular(borderRadius);

    if (useOpaque) {
      return DecoratedBox(
        decoration: BoxDecoration(
          color: AppColors.glassOpaqueFallback,
          borderRadius: radius,
          border: Border.all(
            color: borderColor ?? AppColors.glassOpaqueBorder,
            width: 1.0,
          ),
        ),
        child: padding != null
            ? Padding(padding: padding!, child: child)
            : child,
      );
    }

    return ClipRRect(
      borderRadius: radius,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 19.0, sigmaY: 19.0),
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: reinforced
                ? AppColors.glassFillReinforced
                : AppColors.glassFill,
            borderRadius: radius,
            border: Border.all(
              color: borderColor ?? AppColors.borderHairline6,
              width: 1.0,
            ),
          ),
          child: padding != null
              ? Padding(padding: padding!, child: child)
              : child,
        ),
      ),
    );
  }
}
