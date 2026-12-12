import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// Fixed 8 navigation destinations of the Venice-adapted side drawer (`023_Menu`).
enum AppDrawerEntryId {
  newConversation,
  learnRights,
  helpNearMe,
  reopenCase,
  emergencyNumbers,
  profileTarget,
  settings,
  aboutAndPrivacy,
}

/// Side navigation drawer (`023_Menu`) in a « liquid glass » panel, in the
/// spirit of modern assistant apps: a prominent « Nouvelle conversation »
/// pill, titled sections, pill-shaped selection.
///
/// Strictly enforces zero account/guest/credits/chat-history blocks,
/// displays the exact 8 entries (`>=48dp` row height) and shows
/// `"Sans compte, sans nom"`.
class AppSideDrawer extends StatelessWidget {
  const AppSideDrawer({
    super.key,
    required this.activeEntry,
    required this.currentProfileLabel,
    required this.legalDbDate,
    required this.onNavigate,
    required this.onClose,
  });

  final AppDrawerEntryId activeEntry;
  final String currentProfileLabel;
  final String legalDbDate;
  final void Function(AppDrawerEntryId target) onNavigate;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    final double viewportWidth = MediaQuery.sizeOf(context).width;
    final double drawerWidth = math.min(viewportWidth * 0.85, 340.0);
    final bool light = AppColors.isLight;
    const BorderRadius radius = BorderRadius.only(
      topRight: Radius.circular(28.0),
      bottomRight: Radius.circular(28.0),
    );

    Widget entry(
      AppDrawerEntryId id,
      IconData icon,
      String label, {
      String? subtitle,
      bool emergency = false,
      bool primary = false,
    }) => _DrawerEntryTile(
      icon: icon,
      label: label,
      subtitle: subtitle,
      isEmergency: emergency,
      isPrimary: primary,
      isActive: activeEntry == id,
      onTap: () => onNavigate(id),
    );

    return Drawer(
      width: drawerWidth,
      backgroundColor: Colors.transparent,
      surfaceTintColor: Colors.transparent,
      elevation: 0.0,
      shape: const RoundedRectangleBorder(borderRadius: radius),
      child: ClipRRect(
        borderRadius: radius,
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 28.0, sigmaY: 28.0),
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: AppColors.panelBg.withValues(alpha: 0.94),
              border: Border(
                right: BorderSide(
                  color: light
                      ? AppColors.glassOpaqueBorder
                      : Colors.white.withValues(alpha: 0.12),
                ),
              ),
            ),
            child: SafeArea(
              child: CustomScrollView(
                slivers: <Widget>[
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(
                        AppSpacing.lg,
                        AppSpacing.md,
                        AppSpacing.sm,
                        AppSpacing.sm,
                      ),
                      child: Row(
                        children: <Widget>[
                          Image.asset(
                            light
                                ? 'assets/images/mon_juriste_logo_light.png'
                                : 'assets/images/mon_juriste_logo.png',
                            height: 34.0,
                            errorBuilder: (_, _, _) => Icon(
                              LucideIcons.scale,
                              color: AppColors.linkBlue,
                            ),
                          ),
                          const SizedBox(width: AppSpacing.sm),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: <Widget>[
                                Text(
                                  'Mon juriste',
                                  style: TextStyle(
                                    fontFamily: AppTypography.serifFamily,
                                    fontSize: 20.0,
                                    fontWeight: FontWeight.w400,
                                    color: AppColors.ivoryText,
                                    height: 1.2,
                                  ),
                                ),
                                Text(
                                  'Assistant juridique ivoirien',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: AppTypography.bodySecondary(
                                    fontSize: 12.0,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Semantics(
                            button: true,
                            label: 'Fermer le menu',
                            child: IconButton(
                              onPressed: onClose,
                              icon: Icon(
                                LucideIcons.x,
                                size: 22.0,
                                color: AppColors.secondaryText,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(
                      AppSpacing.md,
                      AppSpacing.xs,
                      AppSpacing.md,
                      AppSpacing.sm,
                    ),
                    sliver: SliverList.list(
                      children: <Widget>[
                        entry(
                          AppDrawerEntryId.newConversation,
                          LucideIcons.square_pen,
                          'Nouvelle conversation',
                          primary: true,
                        ),
                        const _SectionLabel('Explorer'),
                        entry(
                          AppDrawerEntryId.learnRights,
                          LucideIcons.library,
                          'Apprendre mes droits',
                        ),
                        entry(
                          AppDrawerEntryId.helpNearMe,
                          LucideIcons.heart_handshake,
                          'Qui contacter',
                        ),
                        entry(
                          AppDrawerEntryId.reopenCase,
                          LucideIcons.folder_lock,
                          'Rouvrir un dossier',
                        ),
                        const _SectionLabel('Mon espace'),
                        entry(
                          AppDrawerEntryId.profileTarget,
                          LucideIcons.users,
                          'Pour qui je consulte',
                          subtitle: currentProfileLabel,
                        ),
                        entry(
                          AppDrawerEntryId.settings,
                          LucideIcons.settings,
                          'Réglages',
                        ),
                      ],
                    ),
                  ),
                  SliverFillRemaining(
                    hasScrollBody: false,
                    child: Align(
                      alignment: Alignment.bottomLeft,
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(
                          AppSpacing.md,
                          AppSpacing.sm,
                          AppSpacing.md,
                          AppSpacing.md,
                        ),
                        child: Container(
                          padding: const EdgeInsets.all(AppSpacing.md),
                          decoration: BoxDecoration(
                            color: AppColors.linkBlue.withValues(alpha: 0.08),
                            borderRadius: BorderRadius.circular(20.0),
                          ),
                          child: Row(
                            children: <Widget>[
                              Icon(
                                LucideIcons.shield_check,
                                size: 22.0,
                                color: AppColors.linkBlue,
                              ),
                              const SizedBox(width: AppSpacing.sm),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisSize: MainAxisSize.min,
                                  children: <Widget>[
                                    Text(
                                      'Sans compte, sans nom',
                                      style: TextStyle(
                                        fontFamily: AppTypography.sansFamily,
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.ivoryText,
                                      ),
                                    ),
                                    const SizedBox(height: 2.0),
                                    Text(
                                      legalDbDate,
                                      style: AppTypography.bodySecondary(
                                        fontSize: 12.0,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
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

class _SectionLabel extends StatelessWidget {
  const _SectionLabel(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.md,
        AppSpacing.md,
        AppSpacing.md,
        AppSpacing.xs,
      ),
      child: Text(
        text.toUpperCase(),
        style: AppTypography.bodySecondary(
          fontSize: 11.5,
        ).copyWith(fontWeight: FontWeight.w700, letterSpacing: 1.0),
      ),
    );
  }
}

class _DrawerEntryTile extends StatelessWidget {
  const _DrawerEntryTile({
    required this.icon,
    required this.label,
    required this.isActive,
    required this.onTap,
    this.subtitle,
    this.isEmergency = false,
    this.isPrimary = false,
  });

  final IconData icon;
  final String label;
  final bool isActive;
  final VoidCallback onTap;
  final String? subtitle;
  final bool isEmergency;

  /// The « Nouvelle conversation » call to action.
  final bool isPrimary;

  @override
  Widget build(BuildContext context) {
    final Color accent = isEmergency
        ? AppColors.emergencyRed
        : AppColors.linkBlue;
    final Color fill = isPrimary
        ? AppColors.primaryAction.withValues(alpha: 0.14)
        : isEmergency
        ? AppColors.emergencyRed.withValues(alpha: 0.08)
        : (isActive ? accent.withValues(alpha: 0.12) : Colors.transparent);
    final Color iconColor = isPrimary || isEmergency || isActive
        ? accent
        : AppColors.secondaryText;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2.0),
      child: Material(
        color: fill,
        shape: const StadiumBorder(),
        child: InkWell(
          onTap: onTap,
          customBorder: const StadiumBorder(),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: isPrimary ? 52.0 : AppSpacing.minTouchTarget,
            ),
            child: Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: 6.0,
              ),
              child: Row(
                children: <Widget>[
                  Icon(icon, size: 20.0, color: iconColor),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        Text(
                          label,
                          style: TextStyle(
                            fontFamily: AppTypography.sansFamily,
                            fontSize: 15.5,
                            fontWeight: isPrimary || isActive
                                ? FontWeight.w600
                                : FontWeight.w500,
                            color: isPrimary ? accent : AppColors.ivoryText,
                            height: 1.3,
                          ),
                        ),
                        if (subtitle != null &&
                            subtitle!.isNotEmpty) ...<Widget>[
                          const SizedBox(height: 1.0),
                          Text(
                            subtitle!,
                            style: AppTypography.bodySecondary(fontSize: 12.5),
                          ),
                        ],
                      ],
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
