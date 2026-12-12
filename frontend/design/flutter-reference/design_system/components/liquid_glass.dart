import 'dart:ui';

import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';

/// « Liquid glass » surface: translucent fill, soft sheen and a light-catching
/// edge, so the living-water video shows through.
///
/// - [blur] adds a real backdrop blur. Use it for a few fixed surfaces
///   (composer, bottom bar, top buttons); keep it off for list items, where
///   the translucent fill alone reads as glass and stays cheap on low-end
///   phones.
/// - With « reduce motion » or [forceOpaque], falls back to an opaque panel.
class LiquidGlass extends StatelessWidget {
  const LiquidGlass({
    super.key,
    required this.child,
    this.borderRadius = 22.0,
    this.padding,
    this.blur = false,
    this.tint,
    this.shadow = false,
    this.forceOpaque = false,
    this.circle = false,
  });

  final Widget child;
  final double borderRadius;
  final EdgeInsetsGeometry? padding;
  final bool blur;

  /// Overrides the glass fill (e.g. a red-tinted emergency surface).
  final Color? tint;
  final bool shadow;
  final bool forceOpaque;
  final bool circle;

  /// Glass fill for the active palette.
  ///
  /// Light mode uses frosted white; dark mode uses frosted deep slate so text
  /// stays crisp over the moving living-water background while preserving the
  /// translucent glass depth and luminous edge.
  static Color fill({bool strong = false}) => AppColors.isLight
      ? (strong ? const Color(0xDBFFFFFF) : const Color(0xB8FFFFFF))
      : (strong ? const Color(0xCC10161F) : const Color(0xB010161F));

  @override
  Widget build(BuildContext context) {
    final bool light = AppColors.isLight;
    final bool opaque = forceOpaque;
    final BorderRadius radius = BorderRadius.circular(
      circle ? 999.0 : borderRadius,
    );
    final Color base = opaque
        ? AppColors.glassOpaqueFallback
        : (tint ?? fill(strong: blur));

    Widget content = DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: radius,
        gradient: opaque
            ? null
            : LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: <Color>[
                  Colors.white.withValues(alpha: light ? 0.35 : 0.07),
                  Colors.white.withValues(alpha: 0.0),
                ],
                stops: const <double>[0.0, 0.6],
              ),
      ),
      child: padding == null ? child : Padding(padding: padding!, child: child),
    );

    // The tint sits under the sheen gradient.
    content = DecoratedBox(
      decoration: BoxDecoration(color: base, borderRadius: radius),
      child: content,
    );

    content = CustomPaint(
      foregroundPainter: _GlassEdgePainter(
        radius: circle ? null : borderRadius,
        light: light,
      ),
      child: content,
    );

    content = ClipRRect(
      borderRadius: radius,
      child: blur && !opaque
          ? BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 22.0, sigmaY: 22.0),
              child: content,
            )
          : content,
    );

    if (shadow) {
      content = DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: radius,
          boxShadow: <BoxShadow>[
            BoxShadow(
              color: Colors.black.withValues(alpha: light ? 0.08 : 0.30),
              blurRadius: 24.0,
              offset: const Offset(0.0, 8.0),
            ),
          ],
        ),
        child: content,
      );
    }
    return content;
  }
}

/// Light-catching rim: bright on the top-left, fading to a faint line.
class _GlassEdgePainter extends CustomPainter {
  const _GlassEdgePainter({required this.radius, required this.light});

  /// Null means a full circle / stadium.
  final double? radius;
  final bool light;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect rect = (Offset.zero & size).deflate(0.5);
    final RRect rrect = RRect.fromRectAndRadius(
      rect,
      Radius.circular(radius ?? size.shortestSide / 2),
    );
    final Paint paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: <Color>[
          Colors.white.withValues(alpha: light ? 0.95 : 0.30),
          Colors.white.withValues(alpha: light ? 0.35 : 0.06),
          (light ? Colors.black : Colors.white).withValues(
            alpha: light ? 0.06 : 0.12,
          ),
        ],
        stops: const <double>[0.0, 0.5, 1.0],
      ).createShader(rect);
    canvas.drawRRect(rrect, paint);
  }

  @override
  bool shouldRepaint(_GlassEdgePainter old) =>
      old.radius != radius || old.light != light;
}
