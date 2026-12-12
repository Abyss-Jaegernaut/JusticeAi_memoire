import 'package:flutter/material.dart';

/// Row of circular PIN-entry indicator dots, filled left-to-right as digits
/// are typed. Used on every numeric-code screen (decoy unlock, session
/// create/reopen code, pause code) — previously reimplemented separately on
/// each one with drifting dot size/spacing, which matters here since these
/// are security-sensitive entry screens.
class PinDotsRow extends StatelessWidget {
  const PinDotsRow({
    super.key,
    required this.length,
    required this.filledCount,
    required this.fillColor,
    required this.borderColor,
    this.dotSize = 16.0,
    this.horizontalMargin = 6.0,
  });

  final int length;
  final int filledCount;
  final Color fillColor;
  final Color borderColor;
  final double dotSize;
  final double horizontalMargin;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: List<Widget>.generate(length, (int i) {
        final bool filled = i < filledCount;
        return Container(
          width: dotSize,
          height: dotSize,
          margin: EdgeInsets.symmetric(horizontal: horizontalMargin),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: filled ? fillColor : Colors.transparent,
            border: Border.all(color: borderColor, width: 1.5),
          ),
        );
      }),
    );
  }
}
