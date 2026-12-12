import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_typography.dart';
import 'liquid_glass.dart';

/// Phone-style PIN pad (1 2 3 / 4 5 6 / 7 8 9 / ⌫ 0 ✓) with round glass keys.
///
/// Standard order on purpose: in an emergency, a familiar layout is faster
/// than a shuffled one.
class AppPinPad extends StatelessWidget {
  const AppPinPad({
    super.key,
    required this.onDigit,
    required this.onBackspace,
    this.onSubmit,
  });

  final ValueChanged<String> onDigit;
  final VoidCallback onBackspace;

  /// Null hides the ✓ key.
  final VoidCallback? onSubmit;

  static const List<String> _letters = <String>[
    '',
    'ABC',
    'DEF',
    'GHI',
    'JKL',
    'MNO',
    'PQRS',
    'TUV',
    'WXYZ',
  ];

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (BuildContext context, BoxConstraints c) {
        final double key = math.min(76.0, (c.maxWidth - 48.0) / 3);
        Widget digit(int n) => _PadKey(
          size: key,
          semanticLabel: '$n',
          onTap: () => onDigit('$n'),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              Text(
                '$n',
                style: TextStyle(
                  fontFamily: AppTypography.sansFamily,
                  fontSize: key * 0.38,
                  fontWeight: FontWeight.w400,
                  color: AppColors.ivoryText,
                  height: 1.1,
                ),
              ),
              if (n >= 2)
                Text(
                  _letters[n - 1],
                  style: TextStyle(
                    fontFamily: AppTypography.sansFamily,
                    fontSize: 9.5,
                    letterSpacing: 1.2,
                    fontWeight: FontWeight.w600,
                    color: AppColors.secondaryText,
                  ),
                ),
            ],
          ),
        );

        Widget row(List<Widget> keys) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 7.0),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: <Widget>[
              keys[0],
              const SizedBox(width: 24.0),
              keys[1],
              const SizedBox(width: 24.0),
              keys[2],
            ],
          ),
        );

        return Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            row(<Widget>[digit(1), digit(2), digit(3)]),
            row(<Widget>[digit(4), digit(5), digit(6)]),
            row(<Widget>[digit(7), digit(8), digit(9)]),
            row(<Widget>[
              _PadKey(
                size: key,
                semanticLabel: 'Effacer',
                plain: true,
                onTap: onBackspace,
                child: Icon(
                  LucideIcons.delete,
                  size: key * 0.32,
                  color: AppColors.ivoryText,
                ),
              ),
              digit(0),
              if (onSubmit != null)
                _PadKey(
                  size: key,
                  semanticLabel: 'Valider',
                  filled: true,
                  onTap: onSubmit!,
                  child: Icon(
                    LucideIcons.check,
                    size: key * 0.36,
                    color: AppColors.onPrimaryAction,
                  ),
                )
              else
                SizedBox(width: key, height: key),
            ]),
          ],
        );
      },
    );
  }
}

class _PadKey extends StatelessWidget {
  const _PadKey({
    required this.size,
    required this.semanticLabel,
    required this.onTap,
    required this.child,
    this.filled = false,
    this.plain = false,
  });

  final double size;
  final String semanticLabel;
  final VoidCallback onTap;
  final Widget child;
  final bool filled;
  final bool plain;

  @override
  Widget build(BuildContext context) {
    final Widget ink = Material(
      type: MaterialType.transparency,
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onTap,
        child: SizedBox(
          width: size,
          height: size,
          child: Center(child: child),
        ),
      ),
    );
    return Semantics(
      button: true,
      label: semanticLabel,
      excludeSemantics: true,
      child: plain
          ? ink
          : LiquidGlass(
              circle: true,
              tint: filled ? AppColors.primaryAction : null,
              child: ink,
            ),
    );
  }
}
