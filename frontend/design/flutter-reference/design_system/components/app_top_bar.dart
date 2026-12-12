import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_spacing.dart';
import 'app_icon_label_pill.dart';
import 'liquid_glass.dart';

enum TopBarMode { none, standard1308, youth116First }

enum AppTopLeading { none, menu, back, close }

/// Persistent Venice-adapted top safety bar (`56dp + SafeArea.top`).
///
/// Always keeps emergency pills (`116` strictly before `1308` in Youth mode)
/// and the high-contrast Ivory `Quitter` pill (`#EEEDE4`/`#0E1217` +
/// `1.5dp #26303B` border) at the fixed top-right position, even on `320dp`
/// viewports and `200%` text scaling.
class AppTopBar extends StatelessWidget implements PreferredSizeWidget {
  const AppTopBar({
    super.key,
    required this.mode,
    required this.leading,
    this.onLeadingPressed,
    this.extraLeading,
    required this.onEmergency1308,
    this.onEmergency116,
    required this.onQuickExit,
    this.isDarkCameraOverlay = false,
    this.backgroundColor,
  });

  final TopBarMode mode;
  final AppTopLeading leading;
  final VoidCallback? onLeadingPressed;

  /// Optional action shown right after the leading button (e.g. new chat).
  final Widget? extraLeading;
  final VoidCallback onEmergency1308;
  final VoidCallback? onEmergency116;
  final VoidCallback onQuickExit;
  final bool isDarkCameraOverlay;
  final Color? backgroundColor;

  static const double barHeight = 56.0;

  @override
  Size get preferredSize =>
      mode == TopBarMode.none ? Size.zero : const Size.fromHeight(barHeight);

  @override
  Widget build(BuildContext context) {
    if (mode == TopBarMode.none) {
      return const SizedBox.shrink();
    }

    final double viewportWidth = MediaQuery.sizeOf(context).width;
    final bool isCompact = viewportWidth < 360.0;
    final double gap = isCompact ? AppSpacing.xs : AppSpacing.sm;
    final Color effectiveBg =
        backgroundColor ??
        (isDarkCameraOverlay ? AppColors.scannerBg : Colors.transparent);

    return ColoredBox(
      color: effectiveBg,
      child: SafeArea(
        bottom: false,
        minimum: const EdgeInsets.only(top: 10.0),
        child: Padding(
          padding: const EdgeInsets.only(top: 4.0, bottom: 4.0),
          child: SizedBox(
            height: barHeight,
            child: Padding(
              padding: EdgeInsets.symmetric(
                horizontal: isCompact ? AppSpacing.sm : AppSpacing.md,
              ),
              child: Row(
                children: <Widget>[
                  _LeadingAction(leading: leading, onPressed: onLeadingPressed),
                  ?extraLeading,
                  SizedBox(width: gap),
                  Expanded(
                    child: Align(
                      alignment: Alignment.centerRight,
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: Alignment.centerRight,
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            if (mode == TopBarMode.youth116First) ...<Widget>[
                              _EmergencyNumberPill(
                                number: '116',
                                semanticLabel:
                                    'Appeler le 116, protection de l\'enfance',
                                compact: isCompact,
                                onTap: onEmergency116 ?? onEmergency1308,
                              ),
                              SizedBox(width: gap),
                            ],
                            _EmergencyNumberPill(
                              number: 'Urgences',
                              semanticLabel:
                                  'Numéros d\'urgence : 1308, 116, Police, SAMU',
                              compact: isCompact,
                              onTap: onEmergency1308,
                            ),
                            SizedBox(width: gap),
                            _QuitterPill(
                              compact: isCompact,
                              onTap: onQuickExit,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _LeadingAction extends StatelessWidget {
  const _LeadingAction({required this.leading, required this.onPressed});

  final AppTopLeading leading;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    if (leading == AppTopLeading.none) {
      return const SizedBox(
        width: AppSpacing.minTouchTarget,
        height: AppSpacing.minTouchTarget,
      );
    }

    final IconData icon;
    final String label;
    switch (leading) {
      case AppTopLeading.menu:
        icon = LucideIcons.menu;
        label = 'Ouvrir le menu';
      case AppTopLeading.back:
        icon = LucideIcons.arrow_left;
        label = 'Retour';
      case AppTopLeading.close:
        icon = LucideIcons.x;
        label = 'Fermer';
      case AppTopLeading.none:
        return const SizedBox.shrink();
    }

    return Tooltip(
      message: label,
      child: Semantics(
        button: true,
        label: label,
        child: InkResponse(
          onTap: onPressed,
          radius: 24.0,
          child: SizedBox(
            width: AppSpacing.minTouchTarget,
            height: AppSpacing.minTouchTarget,
            child: Center(
              child: leading == AppTopLeading.menu
                  ? LiquidGlass(
                      circle: true,
                      blur: true,
                      child: SizedBox(
                        width: 40.0,
                        height: 40.0,
                        child: Center(
                          child: Icon(
                            icon,
                            size: 20.0,
                            color: AppColors.ivoryText,
                          ),
                        ),
                      ),
                    )
                  : Icon(icon, size: 22.0, color: AppColors.ivoryText),
            ),
          ),
        ),
      ),
    );
  }
}

class _EmergencyNumberPill extends StatelessWidget {
  const _EmergencyNumberPill({
    required this.number,
    required this.semanticLabel,
    required this.compact,
    required this.onTap,
  });

  final String number;
  final String semanticLabel;
  final bool compact;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return AppIconLabelPill(
      icon: LucideIcons.phone,
      label: number,
      semanticLabel: semanticLabel,
      backgroundColor: AppColors.emergencyRed,
      foregroundColor: AppColors.onPrimaryAction,
      onTap: onTap,
      iconSize: 14.0,
      iconGap: 4.0,
      fontSize: 13.5,
      fontWeight: FontWeight.w700,
      horizontalPadding: compact ? 8.0 : 12.0,
      fixedHeight: 36.0,
      scaleDownToFit: true,
    );
  }
}

class _QuitterPill extends StatelessWidget {
  const _QuitterPill({required this.compact, required this.onTap});

  final bool compact;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return AppIconLabelPill(
      icon: LucideIcons.log_out,
      label: 'Quitter',
      semanticLabel: 'Quitter rapidement l\'application',
      backgroundColor: AppColors.quitterBg,
      foregroundColor: AppColors.quitterFg,
      borderColor: AppColors.quitterBorder,
      borderWidth: 1.5,
      onTap: onTap,
      iconSize: 14.0,
      iconGap: 4.0,
      fontSize: 13.5,
      fontWeight: FontWeight.w700,
      horizontalPadding: compact ? 10.0 : 12.0,
      fixedHeight: 36.0,
      scaleDownToFit: true,
    );
  }
}
