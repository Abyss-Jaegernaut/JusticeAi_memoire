import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_spacing.dart';
import 'app_icon_label_pill.dart';
import 'edge_fade_scrollable.dart';

class SituationChipItem {
  const SituationChipItem({
    required this.id,
    required this.label,
    required this.icon,
    this.isUrgent = false,
  });

  final String id;
  final String label;
  final IconData icon;

  /// True for the two situations that already redirect straight to an
  /// emergency protocol screen (`violences_sexuelles`, `enfant_danger`),
  /// so their card can be visually marked as urgent instead of looking
  /// identical to the purely informational ones.
  final bool isUrgent;
}

/// Horizontal scrolling row of situation chips (`ACC-03`) plus `"Tout voir"`.
///
/// Strictly avoids `BackdropFilter` inside scrolling list items (`DEC-08`)
/// while maintaining `>=48dp` vertical touch targets and `999dp` pill shapes.
class HorizontalChipsRow extends StatelessWidget {
  const HorizontalChipsRow({
    super.key,
    required this.items,
    required this.onItemTap,
    required this.onSeeAllTap,
    this.seeAllLabel = 'Tout voir',
    this.padding,
  });

  final List<SituationChipItem> items;
  final void Function(SituationChipItem item) onItemTap;
  final VoidCallback onSeeAllTap;
  final String seeAllLabel;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    final double scaledFont = MediaQuery.textScalerOf(context).scale(14.0);
    final double rowHeight = math.max(
      AppSpacing.minTouchTarget,
      scaledFont + 30.0,
    );

    return SizedBox(
      height: rowHeight,
      child: EdgeFadeScrollable(
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          padding:
              padding ??
              EdgeInsets.symmetric(
                horizontal: AppSpacing.horizontalMargin(
                  MediaQuery.sizeOf(context).width,
                ),
              ),
          itemCount: items.length + 1,
          separatorBuilder: (_, _) => const SizedBox(width: AppSpacing.sm),
          itemBuilder: (BuildContext context, int index) {
            if (index == items.length) {
              return _SituationPill(
                label: seeAllLabel,
                icon: LucideIcons.arrow_right,
                isHighlighted: true,
                onTap: onSeeAllTap,
              );
            }
            final SituationChipItem item = items[index];
            return _SituationPill(
              label: item.label,
              icon: item.icon,
              onTap: () => onItemTap(item),
            );
          },
        ),
      ),
    );
  }
}

class _SituationPill extends StatelessWidget {
  const _SituationPill({
    required this.label,
    required this.icon,
    required this.onTap,
    this.isHighlighted = false,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;
  final bool isHighlighted;

  @override
  Widget build(BuildContext context) {
    final double scaledFont = MediaQuery.textScalerOf(context).scale(14.0);
    final double visualHeight = math.max(36.0, scaledFont + 18.0);
    final Color foreground = isHighlighted
        ? AppColors.linkBlue
        : AppColors.ivoryText;

    return AppIconLabelPill(
      icon: icon,
      label: label,
      semanticLabel: label,
      backgroundColor: AppColors.chipBgDark72,
      foregroundColor: foreground,
      borderColor: isHighlighted
          ? AppColors.linkBlue.withValues(alpha: 0.45)
          : AppColors.borderHairline6,
      onTap: onTap,
      fontSize: 14.0,
      fontWeight: FontWeight.w500,
      horizontalPadding: 14.0,
      fixedHeight: visualHeight,
    );
  }
}
