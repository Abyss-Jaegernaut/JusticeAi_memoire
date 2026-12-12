import 'package:flutter/material.dart';

/// Wraps a horizontally scrollable row with a soft edge fade, signalling to
/// the user that more content continues off-screen (there is otherwise no
/// visual cue that the emergency banner or situation chips scroll).
class EdgeFadeScrollable extends StatelessWidget {
  const EdgeFadeScrollable({
    super.key,
    required this.child,
    this.fadeWidth = 18.0,
  });

  final Widget child;
  final double fadeWidth;

  @override
  Widget build(BuildContext context) {
    return ShaderMask(
      blendMode: BlendMode.dstIn,
      shaderCallback: (Rect bounds) {
        final double fraction = bounds.width <= 0.0
            ? 0.0
            : (fadeWidth / bounds.width).clamp(0.0, 0.5);
        return LinearGradient(
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
          colors: const <Color>[
            Colors.transparent,
            Colors.white,
            Colors.white,
            Colors.transparent,
          ],
          stops: <double>[0.0, fraction, 1.0 - fraction, 1.0],
        ).createShader(bounds);
      },
      child: child,
    );
  }
}
