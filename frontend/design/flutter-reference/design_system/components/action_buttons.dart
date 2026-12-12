import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';
import 'app_icon_label_pill.dart';

/// Solid primary action CTA (`#1E4E9C` fill + `#FFFFFF` label, `8.00:1` AAA),
/// or destructive emergency red (`#C42B2B` fill + `#FFFFFF` label) when
/// [isDestructive] is true.
class AppPrimaryButton extends StatelessWidget {
  const AppPrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.isDestructive = false,
    this.isLoading = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final bool isDestructive;
  final bool isLoading;

  @override
  Widget build(BuildContext context) {
    final Color bg = isDestructive
        ? AppColors.emergencyRed
        : AppColors.primaryAction;

    return SizedBox(
      width: double.infinity,
      child: FilledButton(
        onPressed: isLoading ? null : onPressed,
        style: FilledButton.styleFrom(
          backgroundColor: bg,
          disabledBackgroundColor: bg.withValues(alpha: 0.45),
          foregroundColor: AppColors.onPrimaryAction,
          minimumSize: const Size(double.infinity, AppSpacing.minTouchTarget),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.xl,
            vertical: AppSpacing.md,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadii.row),
          ),
        ),
        child: isLoading
            ? SizedBox(
                width: 20.0,
                height: 20.0,
                child: CircularProgressIndicator(
                  strokeWidth: 2.0,
                  color: AppColors.onPrimaryAction,
                ),
              )
            : Row(
                mainAxisSize: MainAxisSize.min,
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  if (icon != null) ...<Widget>[
                    Icon(icon, size: 18.0, color: AppColors.onPrimaryAction),
                    const SizedBox(width: AppSpacing.sm),
                  ],
                  Flexible(
                    child: Text(
                      label,
                      textAlign: TextAlign.center,
                      style: AppTypography.buttonLabel(),
                    ),
                  ),
                ],
              ),
      ),
    );
  }
}

/// Secondary hairline button for non-primary actions (`minHeight >= 48dp`).
class AppSecondaryButton extends StatelessWidget {
  const AppSecondaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      child: OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          backgroundColor: AppColors.elevatedSurface,
          foregroundColor: AppColors.ivoryText,
          minimumSize: const Size(double.infinity, AppSpacing.minTouchTarget),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.xl,
            vertical: AppSpacing.md,
          ),
          side: BorderSide(color: AppColors.borderHairline6, width: 1.0),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadii.row),
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: <Widget>[
            if (icon != null) ...<Widget>[
              Icon(icon, size: 18.0, color: AppColors.linkBlue),
              const SizedBox(width: AppSpacing.sm),
            ],
            Flexible(
              child: Text(
                label,
                textAlign: TextAlign.center,
                style: AppTypography.buttonLabel(color: AppColors.ivoryText),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Tactile `"Écouter"` pill button for screen/section audio playback (`ACS-04`).
class AudioListenButton extends StatelessWidget {
  const AudioListenButton({
    super.key,
    required this.onPressed,
    this.isPlaying = false,
    this.label = 'Écouter',
    this.playingLabel = 'Arrêter',
  });

  final VoidCallback? onPressed;
  final bool isPlaying;
  final String label;
  final String playingLabel;

  @override
  Widget build(BuildContext context) {
    final String effectiveLabel = isPlaying ? playingLabel : label;
    return AppIconLabelPill(
      icon: LucideIcons.volume_2,
      label: effectiveLabel,
      backgroundColor: isPlaying
          ? AppColors.advisoryBadgeBg
          : AppColors.elevatedSurface,
      foregroundColor: AppColors.ivoryText,
      iconColor: AppColors.linkBlue,
      borderColor: isPlaying ? AppColors.linkBlue : AppColors.borderHairline6,
      onTap: onPressed,
      iconSize: 18.0,
      labelStyle: AppTypography.buttonLabel(color: AppColors.ivoryText),
      horizontalPadding: AppSpacing.lg,
      verticalPadding: AppSpacing.sm,
    );
  }
}
