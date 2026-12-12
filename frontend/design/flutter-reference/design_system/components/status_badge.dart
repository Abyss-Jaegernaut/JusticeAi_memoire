import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import 'app_icon_label_pill.dart';

enum StatusBadgeKind { verified, advisory, offline, online, danger }

/// Accessible status pill that ALWAYS pairs a thin Lucide icon with an explicit
/// text label (zero color-only signaling, zero orange/amber/violet hues).
class StatusBadge extends StatelessWidget {
  const StatusBadge({
    super.key,
    required this.kind,
    required this.label,
    this.onTap,
  });

  final StatusBadgeKind kind;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final Color backgroundColor;
    final Color foregroundColor;
    final Color iconColor;
    final Color borderColor;
    final IconData icon;

    switch (kind) {
      case StatusBadgeKind.verified:
        backgroundColor = AppColors.verifiedBadgeBg;
        foregroundColor = AppColors.onPrimaryAction;
        iconColor = AppColors.onPrimaryAction;
        borderColor = Colors.transparent;
        icon = LucideIcons.circle_check;
      case StatusBadgeKind.advisory:
        backgroundColor = AppColors.advisoryBadgeBg;
        foregroundColor = AppColors.ivoryText;
        iconColor = AppColors.linkBlue;
        borderColor = AppColors.linkBlue;
        icon = LucideIcons.info;
      case StatusBadgeKind.offline:
        backgroundColor = AppColors.elevatedSurface;
        foregroundColor = AppColors.ivoryText;
        iconColor = AppColors.secondaryText;
        borderColor = AppColors.borderHairline6;
        icon = LucideIcons.wifi_off;
      case StatusBadgeKind.online:
        backgroundColor = AppColors.elevatedSurface;
        foregroundColor = AppColors.ivoryText;
        iconColor = AppColors.linkBlue;
        borderColor = AppColors.linkBlue;
        icon = LucideIcons.wifi;
      case StatusBadgeKind.danger:
        backgroundColor = AppColors.emergencyRed;
        foregroundColor = AppColors.onPrimaryAction;
        iconColor = AppColors.onPrimaryAction;
        borderColor = Colors.transparent;
        icon = LucideIcons.shield_exclamation_point;
    }

    return AppIconLabelPill(
      icon: icon,
      label: label,
      backgroundColor: backgroundColor,
      foregroundColor: foregroundColor,
      iconColor: iconColor,
      borderColor: borderColor,
      onTap: onTap,
      iconSize: 15.0,
      iconGap: 6.0,
      fontSize: 13.0,
      verticalPadding: 6.0,
    );
  }
}
