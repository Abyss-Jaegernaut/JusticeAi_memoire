import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// Mandatory non-official prototype footer (`ACC-06`, hackathon Art. 6).
class PrototypeFooter extends StatelessWidget {
  const PrototypeFooter({
    super.key,
    this.text =
        'Prototype non officiel, non validé par le MFFE. Données fictives.',
  });

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        2.0,
        AppSpacing.lg,
        AppSpacing.xs,
      ),
      // Kept (hackathon rule) but small and pale so it stays out of the way.
      child: Text(
        text,
        textAlign: TextAlign.center,
        textScaler: MediaQuery.textScalerOf(
          context,
        ).clamp(maxScaleFactor: 1.15),
        style: AppTypography.prototypeFooter().copyWith(
          fontSize: 10.5,
          fontWeight: FontWeight.w500,
          color: AppColors.secondaryText.withValues(alpha: 0.85),
          letterSpacing: 0.2,
        ),
      ),
    );
  }
}
