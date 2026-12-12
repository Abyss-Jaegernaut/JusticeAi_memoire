import 'package:flutter/material.dart';

import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// Shared base for every "icon + short label" pill in the app (top-bar
/// numbers, `Quitter`, `StatusBadge`, `AudioListenButton`, situation chips):
/// one `Semantics` + pill-shaped container + `Row(Icon, Text)`, previously
/// reimplemented five times with near-identical structure and drifting
/// padding/font values.
///
/// Two sizing modes: pass [fixedHeight] for a fixed-height pill (top-bar
/// pills, situation chips), or leave it null for padding-driven auto height
/// (badges, buttons). Pass [labelStyle] to reuse an exact existing
/// `AppTypography` style instead of the [fontSize]/[fontWeight] shorthand.
class AppIconLabelPill extends StatelessWidget {
  const AppIconLabelPill({
    super.key,
    required this.icon,
    required this.label,
    required this.backgroundColor,
    required this.foregroundColor,
    this.iconColor,
    this.borderColor = Colors.transparent,
    this.borderWidth = 1.0,
    this.onTap,
    this.semanticLabel,
    this.iconSize = 16.0,
    this.iconGap = 6.0,
    this.fontSize = 13.5,
    this.fontWeight = FontWeight.w600,
    this.labelStyle,
    this.horizontalPadding = AppSpacing.md,
    this.verticalPadding = AppSpacing.sm,
    this.fixedHeight,
    this.scaleDownToFit = false,
  });

  final IconData icon;
  final String label;
  final Color backgroundColor;
  final Color foregroundColor;
  final Color? iconColor;
  final Color borderColor;
  final double borderWidth;
  final VoidCallback? onTap;
  final String? semanticLabel;
  final double iconSize;
  final double iconGap;
  final double fontSize;
  final FontWeight fontWeight;
  final TextStyle? labelStyle;
  final double horizontalPadding;
  final double verticalPadding;
  final double? fixedHeight;
  final bool scaleDownToFit;

  @override
  Widget build(BuildContext context) {
    final Color effectiveIconColor = iconColor ?? foregroundColor;
    final TextStyle effectiveLabelStyle =
        labelStyle ??
        TextStyle(
          fontFamily: AppTypography.sansFamily,
          fontSize: fontSize,
          fontWeight: fontWeight,
          color: foregroundColor,
          height: 1.15,
        );

    Widget row = Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Icon(icon, size: iconSize, color: effectiveIconColor),
        SizedBox(width: iconGap),
        Flexible(child: Text(label, maxLines: 1, style: effectiveLabelStyle)),
      ],
    );
    if (scaleDownToFit) {
      row = FittedBox(fit: BoxFit.scaleDown, child: row);
    }

    final BoxDecoration decoration = BoxDecoration(
      color: backgroundColor,
      borderRadius: BorderRadius.circular(AppRadii.pill),
      border: Border.all(color: borderColor, width: borderWidth),
    );

    final Widget content = fixedHeight != null
        ? Container(
            height: fixedHeight,
            padding: EdgeInsets.symmetric(horizontal: horizontalPadding),
            decoration: decoration,
            child: Center(child: row),
          )
        : DecoratedBox(
            decoration: decoration,
            child: Padding(
              padding: EdgeInsets.symmetric(
                horizontal: horizontalPadding,
                vertical: verticalPadding,
              ),
              child: row,
            ),
          );

    if (onTap == null) {
      return content;
    }

    return Semantics(
      button: true,
      label: semanticLabel ?? label,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(AppRadii.pill),
          child: ConstrainedBox(
            constraints: const BoxConstraints(
              minWidth: AppSpacing.minTouchTarget,
              minHeight: AppSpacing.minTouchTarget,
            ),
            child: Center(child: content),
          ),
        ),
      ),
    );
  }
}
