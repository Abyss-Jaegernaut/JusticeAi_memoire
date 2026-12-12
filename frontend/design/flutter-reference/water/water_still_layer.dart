import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

/// Instant, zero-allocation frame-0 static night-lake surface.
///
/// Rendered synchronously underneath the shader while [ui.FragmentProgram]
/// initializes, during any [WaterFallbackPolicy] fallback, and on
/// [WaterTier.tier2Youth] so there is never a black flash.
///
/// Strictly uses cool midnight-blue tones (`#0E1217` -> `#142336` -> `#1E3A5F`
/// -> capped `#4E6884` ripple band) with zero orange, gold, or violet.
class WaterStillLayer extends StatelessWidget {
  const WaterStillLayer({super.key});

  @override
  Widget build(BuildContext context) {
    return const RepaintBoundary(
      child: CustomPaint(
        painter: _WaterStillPainter(),
        isComplex: false,
        willChange: false,
        child: SizedBox.expand(),
      ),
    );
  }
}

class _WaterStillPainter extends CustomPainter {
  const _WaterStillPainter();

  static const Color _deepNight = Color(0xFF0E1217);
  static const Color _midNavy = Color(0xFF142336);
  static const Color _slateBlue = Color(0xFF1E3A5F);
  static const Color _cappedCrest = Color(0xFF4E6884);

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    final rect = Offset.zero & size;

    // 1. Base vertical calm dusk/night-lake gradient.
    final basePaint = Paint()
      ..shader = ui.Gradient.linear(
        Offset(size.width * 0.5, 0),
        Offset(size.width * 0.5, size.height),
        const [_deepNight, _midNavy, _slateBlue, _midNavy, _deepNight],
        const [0.0, 0.24, 0.44, 0.72, 1.0],
      );
    canvas.drawRect(rect, basePaint);

    // 2. Soft cool atmospheric reflection band around the open lake center.
    final glowCenter = Offset(size.width * 0.5, size.height * 0.40);
    final glowRadius =
        (size.width > size.height ? size.width : size.height) * 0.55;
    final glowPaint = Paint()
      ..shader = ui.Gradient.radial(
        glowCenter,
        glowRadius,
        [
          _cappedCrest.withValues(alpha: 0.26),
          _slateBlue.withValues(alpha: 0.14),
          _deepNight.withValues(alpha: 0.0),
        ],
        const [0.0, 0.48, 1.0],
      );
    canvas.drawRect(rect, glowPaint);

    // 3. Calm static horizontal ripple bands capped strictly below #4E6884.
    const bandFractions = [0.28, 0.36, 0.43, 0.52, 0.63, 0.76];
    const bandAlphas = [0.10, 0.16, 0.22, 0.18, 0.13, 0.09];

    for (var i = 0; i < bandFractions.length; i++) {
      final y = size.height * bandFractions[i];
      final halfThickness = size.height * (0.012 + i * 0.002);
      final bandRect = Rect.fromLTRB(
        0,
        y - halfThickness,
        size.width,
        y + halfThickness,
      );
      final ripplePaint = Paint()
        ..shader = ui.Gradient.linear(
          Offset(0, y),
          Offset(size.width, y),
          [
            _midNavy.withValues(alpha: 0.0),
            _cappedCrest.withValues(alpha: bandAlphas[i]),
            _midNavy.withValues(alpha: 0.0),
          ],
          const [0.08, 0.50, 0.92],
        );
      canvas.drawRect(bandRect, ripplePaint);
    }
  }

  @override
  bool shouldRepaint(covariant _WaterStillPainter oldDelegate) => false;
}
