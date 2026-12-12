import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_motion.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';
import 'app_top_bar.dart';
import 'compact_switch.dart';

enum SettingsSubpage {
  none,
  general,
  privacy,
  discretion,
  helpAndLegal,
}

class SettingsSheetState {
  const SettingsSheetState({
    this.languageLabel = 'Français',
    this.genderIndex = 0,
    this.audioEnabled = true,
    this.alwaysOffline = true,
    this.textOnlyMode = false,
    this.onlineConsentEnabled = false,
    this.appearanceLabel = 'Notes',
    this.accessCodesLabel = 'Démonstration',
    this.shakeToExitEnabled = false,
    this.flipToHideEnabled = true,
    this.themeIndex = 1,
    this.inactivityTimeoutLabel = '5 minutes',
    this.legalDbDate = 'Base prête',
  });

  final String languageLabel;

  /// Index in `GenderMode`: 0 Féminin, 1 Masculin, 2 Neutre.
  final int genderIndex;
  final bool audioEnabled;
  final bool alwaysOffline;
  final bool textOnlyMode;
  final bool onlineConsentEnabled;
  final String appearanceLabel;

  /// « Démonstration » while the demo codes are active, else « Personnels ».
  final String accessCodesLabel;
  final bool shakeToExitEnabled;
  final bool flipToHideEnabled;

  /// Index in `AppThemePreference`: 0 Système, 1 Jour/Nuit, 2 Clair, 3 Sombre.
  final int themeIndex;
  final String inactivityTimeoutLabel;
  final String legalDbDate;
}

class SettingsSheetCallbacks {
  const SettingsSheetCallbacks({
    this.onLanguageTap,
    this.onGenderChanged,
    this.onToggleAudio,
    this.onToggleAlwaysOffline,
    this.onToggleTextOnly,
    this.onToggleOnlineConsent,
    this.onAppearanceTap,
    this.onSecurityGuideTap,
    this.onAccessCodesTap,
    this.onToggleShakeToExit,
    this.onToggleFlipToHide,
    this.onTestGesturesTap,
    this.onThemeChanged,
    this.onInactivityTap,
    this.onDownloadsTap,
    this.onAboutTap,
    this.onLegalMentionsTap,
    this.onConditionsTap,
    this.onPrivacyTap,
    this.onLicensesTap,
    this.onEraseAllDataTap,
  });

  final VoidCallback? onLanguageTap;

  /// Receives the `GenderMode` index (0 Féminin, 1 Masculin, 2 Neutre).
  final ValueChanged<int>? onGenderChanged;
  final ValueChanged<bool>? onToggleAudio;
  final ValueChanged<bool>? onToggleAlwaysOffline;
  final ValueChanged<bool>? onToggleTextOnly;
  final ValueChanged<bool>? onToggleOnlineConsent;
  final VoidCallback? onAppearanceTap;
  final VoidCallback? onSecurityGuideTap;
  final VoidCallback? onAccessCodesTap;
  final ValueChanged<bool>? onToggleShakeToExit;
  final ValueChanged<bool>? onToggleFlipToHide;
  final VoidCallback? onTestGesturesTap;

  /// Receives the `AppThemePreference` index (see [SettingsSheetState.themeIndex]).
  final ValueChanged<int>? onThemeChanged;
  final VoidCallback? onInactivityTap;
  final VoidCallback? onDownloadsTap;
  final VoidCallback? onAboutTap;
  final VoidCallback? onLegalMentionsTap;
  final VoidCallback? onConditionsTap;
  final VoidCallback? onPrivacyTap;
  final VoidCallback? onLicensesTap;
  final VoidCallback? onEraseAllDataTap;
}

/// Settings bottom sheet (`093_Reglages` L1 + L2).
///
/// Renders the unified safety bar (`Urgences` + `Quitter`) strictly ABOVE the
/// rounded sheet (`20dp` top radius) so emergency exit and help remain 1-tap
/// reachable at all times.
///
/// L1 contains 4 clear sections plus the destructive erase action (strictly NO
/// `"Profil"`). L2 slides horizontally inside the sheet and groups controls
/// into rounded cards.
class SettingsBottomSheet extends StatefulWidget {
  const SettingsBottomSheet({
    super.key,
    required this.state,
    required this.callbacks,
    required this.onClose,
    required this.onEmergency1308,
    required this.onQuickExit,
    this.initialSubpage = SettingsSubpage.none,
    this.emergency116First = false,
    this.onEmergency116,
  });

  final SettingsSheetState state;
  final SettingsSheetCallbacks callbacks;
  final VoidCallback onClose;
  final VoidCallback onEmergency1308;
  final VoidCallback onQuickExit;
  final SettingsSubpage initialSubpage;
  final bool emergency116First;
  final VoidCallback? onEmergency116;

  @override
  State<SettingsBottomSheet> createState() => _SettingsBottomSheetState();
}

class _SettingsBottomSheetState extends State<SettingsBottomSheet> {
  late SettingsSubpage _subpage;

  @override
  void initState() {
    super.initState();
    _subpage = widget.initialSubpage;
  }

  void _openSubpage(SettingsSubpage target) {
    setState(() {
      _subpage = target;
    });
  }

  void _backToL1() {
    setState(() {
      _subpage = SettingsSubpage.none;
    });
  }

  String _subpageTitle(SettingsSubpage page) {
    switch (page) {
      case SettingsSubpage.none:
        return 'Réglages';
      case SettingsSubpage.general:
        return 'Général';
      case SettingsSubpage.privacy:
        return 'Hors ligne et réseau';
      case SettingsSubpage.discretion:
        return 'Discrétion';
      case SettingsSubpage.helpAndLegal:
        return 'À propos et mentions';
    }
  }

  @override
  Widget build(BuildContext context) {
    final bool reduceMotion = MediaQuery.disableAnimationsOf(context);
    final Duration switchDuration = AppMotion.resolve(
      context,
      AppMotion.sheetInnerSlide,
    );

    return ColoredBox(
      color: AppColors.scrimDark60,
      child: Column(
        children: <Widget>[
          AppTopBar(
            mode: TopBarMode.standard1308,
            leading: AppTopLeading.none,
            onEmergency1308: widget.onEmergency1308,
            onEmergency116: widget.onEmergency116,
            onQuickExit: widget.onQuickExit,
          ),
          const SizedBox(height: AppSpacing.xs),
          Expanded(
            child: Container(
              width: double.infinity,
              decoration: BoxDecoration(
                color: AppColors.panelBg,
                borderRadius: BorderRadius.vertical(
                  top: Radius.circular(AppRadii.sheetTop),
                ),
                border: Border(
                  top: BorderSide(color: AppColors.borderHairline6, width: 1.0),
                ),
              ),
              child: SafeArea(
                top: false,
                child: Column(
                  children: <Widget>[
                    _SheetHeader(
                      title: _subpageTitle(_subpage),
                      showBack: _subpage != SettingsSubpage.none,
                      onBack: _backToL1,
                      onClose: widget.onClose,
                    ),
                    Divider(
                      height: 1.0,
                      thickness: 1.0,
                      color: AppColors.borderHairline6,
                    ),
                    Expanded(
                      child: AnimatedSwitcher(
                        duration: switchDuration,
                        switchInCurve: AppMotion.defaultCurve,
                        switchOutCurve: AppMotion.defaultCurve,
                        transitionBuilder:
                            (Widget child, Animation<double> animation) {
                              if (reduceMotion) {
                                return FadeTransition(
                                  opacity: animation,
                                  child: child,
                                );
                              }
                              final bool isL1 =
                                  child.key ==
                                  const ValueKey<SettingsSubpage>(
                                    SettingsSubpage.none,
                                  );
                              final Offset beginOffset = Offset(
                                isL1 ? -0.12 : 0.12,
                                0.0,
                              );
                              return SlideTransition(
                                position: Tween<Offset>(
                                  begin: beginOffset,
                                  end: Offset.zero,
                                ).animate(animation),
                                child: FadeTransition(
                                  opacity: animation,
                                  child: child,
                                ),
                              );
                            },
                        child: _subpage == SettingsSubpage.none
                            ? _buildLevel1(
                                key: const ValueKey<SettingsSubpage>(
                                  SettingsSubpage.none,
                                ),
                              )
                            : _buildLevel2(
                                _subpage,
                                key: ValueKey<SettingsSubpage>(_subpage),
                              ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLevel1({required Key key}) {
    return ListView(
      key: key,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.lg,
        vertical: AppSpacing.md,
      ),
      children: <Widget>[
        _L1Row(
          icon: LucideIcons.sliders_horizontal,
          title: 'Général',
          subtitle: 'Langue, genre, lecture audio et thème',
          onTap: () => _openSubpage(SettingsSubpage.general),
        ),
        _L1Row(
          icon: LucideIcons.shield,
          title: 'Hors ligne et réseau',
          subtitle: 'Mode hors ligne, saisie écrite et packs locaux',
          onTap: () => _openSubpage(SettingsSubpage.privacy),
        ),
        _L1Row(
          icon: LucideIcons.eye_off,
          title: 'Discrétion',
          subtitle: 'Apparence, codes d\'accès, gestes et effacement',
          onTap: () => _openSubpage(SettingsSubpage.discretion),
        ),
        _L1Row(
          icon: LucideIcons.file_text,
          title: 'À propos et mentions',
          subtitle: 'À propos, mentions, confidentialité, licences',
          onTap: () => _openSubpage(SettingsSubpage.helpAndLegal),
        ),
        Padding(
          padding: EdgeInsets.symmetric(vertical: AppSpacing.xs),
          child: Divider(
            height: 1.0,
            thickness: 1.0,
            color: AppColors.borderHairline6,
          ),
        ),
        _L1Row(
          icon: LucideIcons.trash,
          title: 'Effacer toutes les données',
          subtitle: 'Supprime votre session et vos dossiers locaux',
          isDestructive: true,
          showChevron: false,
          onTap: widget.callbacks.onEraseAllDataTap,
        ),
      ],
    );
  }

  Widget _buildLevel2(SettingsSubpage page, {required Key key}) {
    final SettingsSheetState s = widget.state;
    final SettingsSheetCallbacks c = widget.callbacks;

    switch (page) {
      case SettingsSubpage.none:
        return const SizedBox.shrink();
      case SettingsSubpage.general:
        return ListView(
          key: key,
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: <Widget>[
            const _L2SectionTitle('Langue et lecture'),
            _L2GroupedCard(
              children: <Widget>[
                _L2NavRow(
                  icon: LucideIcons.globe,
                  title: 'Langue',
                  valueText: s.languageLabel,
                  onTap: c.onLanguageTap,
                ),
                const _CardInnerDivider(),
                _L2GenderRow(
                  selectedIndex: s.genderIndex,
                  onChanged: c.onGenderChanged,
                ),
                const _CardInnerDivider(),
                _L2SwitchRow(
                  icon: LucideIcons.volume_2,
                  title: 'Lecture audio des écrans',
                  subtitle: 'Bouton Écouter disponible sur chaque carte',
                  value: s.audioEnabled,
                  onChanged: c.onToggleAudio,
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            const _L2SectionTitle('Affichage'),
            _L2GroupedCard(
              children: <Widget>[
                _L2ThemeRow(
                  selectedIndex: s.themeIndex,
                  onChanged: c.onThemeChanged,
                ),
              ],
            ),
          ],
        );
      case SettingsSubpage.privacy:
        return ListView(
          key: key,
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: <Widget>[
            const _L2SectionTitle('Réseau et saisie'),
            _L2GroupedCard(
              children: <Widget>[
                _L2SwitchRow(
                  icon: LucideIcons.wifi_off,
                  title: 'Toujours hors ligne',
                  subtitle: 'Aucune requête réseau envoyée par l\'application',
                  value: s.alwaysOffline,
                  onChanged: c.onToggleAlwaysOffline,
                ),
                const _CardInnerDivider(),
                _L2SwitchRow(
                  icon: LucideIcons.file_text,
                  title: 'Texte seulement',
                  subtitle: 'Désactive le micro et privilégie la saisie écrite',
                  value: s.textOnlyMode,
                  onChanged: c.onToggleTextOnly,
                ),
                const _CardInnerDivider(),
                _L2SwitchRow(
                  icon: LucideIcons.wifi,
                  title: 'Autoriser le mode en ligne',
                  subtitle:
                      'Active l\'analyse en ligne avec vos données masquées',
                  value: s.onlineConsentEnabled,
                  onChanged: c.onToggleOnlineConsent,
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            const _L2SectionTitle('Base juridique locale'),
            _L2GroupedCard(
              children: <Widget>[
                _L2NavRow(
                  icon: LucideIcons.download,
                  title: 'Gérer les packs hors ligne',
                  valueText: s.legalDbDate,
                  onTap: c.onDownloadsTap,
                ),
              ],
            ),
          ],
        );
      case SettingsSubpage.discretion:
        return ListView(
          key: key,
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: <Widget>[
            const _L2SectionTitle('Protection et accès'),
            _L2GroupedCard(
              children: <Widget>[
                _L2NavRow(
                  icon: LucideIcons.smartphone,
                  title: 'Icône et écran leurre',
                  valueText: s.appearanceLabel,
                  onTap: c.onAppearanceTap,
                ),
                const _CardInnerDivider(),
                _L2NavRow(
                  icon: LucideIcons.key_round,
                  title: 'Codes d\'accès',
                  valueText: s.accessCodesLabel,
                  onTap: c.onAccessCodesTap,
                ),
                const _CardInnerDivider(),
                _L2NavRow(
                  icon: LucideIcons.lock,
                  title: 'Consignes de discrétion',
                  onTap: c.onSecurityGuideTap,
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            const _L2SectionTitle('Gestes et effacement'),
            _L2GroupedCard(
              children: <Widget>[
                _L2SwitchRow(
                  icon: LucideIcons.smartphone_nfc,
                  title: 'Retourner pour masquer',
                  subtitle:
                      'Écran face cachée : affiche le leurre sans perdre votre page.',
                  value: s.flipToHideEnabled,
                  onChanged: c.onToggleFlipToHide,
                ),
                const _CardInnerDivider(),
                _L2SwitchRow(
                  icon: LucideIcons.shield_exclamation_point,
                  title: 'Trois secousses pour quitter',
                  subtitle:
                      'Ferme l\'application et efface la session non enregistrée.',
                  value: s.shakeToExitEnabled,
                  onChanged: c.onToggleShakeToExit,
                ),
                const _CardInnerDivider(),
                _L2NavRow(
                  icon: LucideIcons.activity,
                  title: 'Tester les gestes',
                  subtitle: 'Sans rien déclencher (inclut volume bas ×3)',
                  onTap: c.onTestGesturesTap,
                ),
                const _CardInnerDivider(),
                _L2NavRow(
                  icon: LucideIcons.shield,
                  title: 'Effacement automatique',
                  valueText: s.inactivityTimeoutLabel,
                  onTap: c.onInactivityTap,
                ),
              ],
            ),
          ],
        );
      case SettingsSubpage.helpAndLegal:
        return ListView(
          key: key,
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: const <Widget>[
            _L2SectionTitle('À propos'),
            _L2GroupedCard(
              children: <Widget>[
                _L2LegalBlock(
                  icon: LucideIcons.info,
                  title: 'Mon juriste',
                  body:
                      'Prototype d\'information et d\'orientation juridique pour les femmes et les enfants en Côte d\'Ivoire (Défi 5, Tech4Her 2026).\n\nPrototype non officiel, non validé par le MFFE. Données fictives.',
                ),
                _CardInnerDivider(),
                _L2LegalBlock(
                  icon: LucideIcons.shield,
                  title: 'Confidentialité',
                  body:
                      'Zéro compte, zéro traceur, zéro publicité, zéro géolocalisation et zéro sauvegarde cloud. Vos échanges restent en mémoire vive et s\'effacent avec Quitter ou après inactivité.',
                ),
              ],
            ),
            SizedBox(height: AppSpacing.xl),
            _L2SectionTitle('Mentions et cadre'),
            _L2GroupedCard(
              children: <Widget>[
                _L2LegalBlock(
                  icon: LucideIcons.file_text,
                  title: 'Mentions légales',
                  body:
                      'Éditeur : équipe Mon juriste (Tech4Her 2026). Fonctionnement prioritaire hors ligne. L\'application informe et oriente : elle ne remplace pas un avocat, un juriste ou un juge.',
                ),
                _CardInnerDivider(),
                _L2LegalBlock(
                  icon: LucideIcons.scale,
                  title: 'Conditions d\'utilisation',
                  body:
                      'Utilisable sans compte ni inscription. Les informations juridiques sont indicatives et formulées au conditionnel.',
                ),
                _CardInnerDivider(),
                _L2LegalBlock(
                  icon: LucideIcons.book_open,
                  title: 'Licences et modèles',
                  body:
                      'Polices Noto (OFL 1.1), icônes Lucide (ISC), Flutter / Dart, Riverpod, go_router. Notice modèle IA local : Gemma Terms of Use.',
                ),
              ],
            ),
          ],
        );
    }
  }
}

class _SheetHeader extends StatelessWidget {
  const _SheetHeader({
    required this.title,
    required this.showBack,
    required this.onBack,
    required this.onClose,
  });

  final String title;
  final bool showBack;
  final VoidCallback onBack;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: AppSpacing.minTouchTarget + AppSpacing.xs,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.sm),
        child: Row(
          children: <Widget>[
            if (showBack)
              Semantics(
                button: true,
                label: 'Retour aux réglages',
                child: IconButton(
                  onPressed: onBack,
                  icon: Icon(
                    LucideIcons.arrow_left,
                    size: 20.0,
                    color: AppColors.secondaryText,
                  ),
                ),
              )
            else
              const SizedBox(width: AppSpacing.minTouchTarget),
            Expanded(
              child: Text(
                title,
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: AppTypography.sansFamily,
                  fontSize: 16.0,
                  fontWeight: FontWeight.w600,
                  color: AppColors.ivoryText,
                ),
              ),
            ),
            Semantics(
              button: true,
              label: 'Fermer les réglages',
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
    );
  }
}

class _L1Row extends StatelessWidget {
  const _L1Row({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.isDestructive = false,
    this.showChevron = true,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;
  final bool isDestructive;
  final bool showChevron;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppRadii.row),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 56.0),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.sm,
            vertical: AppSpacing.md,
          ),
          child: Row(
            children: <Widget>[
              Icon(
                icon,
                size: 20.0,
                color: isDestructive
                    ? AppColors.emergencyRed
                    : AppColors.ivoryText,
              ),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    Text(
                      title,
                      style: TextStyle(
                        fontFamily: AppTypography.sansFamily,
                        fontSize: 16.0,
                        fontWeight: FontWeight.w600,
                        color: isDestructive
                            ? AppColors.emergencyRed
                            : AppColors.ivoryText,
                      ),
                    ),
                    const SizedBox(height: 2.0),
                    Text(
                      subtitle,
                      style: AppTypography.bodySecondary(fontSize: 14.0),
                    ),
                  ],
                ),
              ),
              if (showChevron) ...<Widget>[
                const SizedBox(width: AppSpacing.sm),
                Icon(
                  LucideIcons.chevron_right,
                  size: 20.0,
                  color: AppColors.secondaryText,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _L2SectionTitle extends StatelessWidget {
  const _L2SectionTitle(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.md,
        AppSpacing.xs,
        AppSpacing.md,
        AppSpacing.sm,
      ),
      child: Text(text, style: AppTypography.sectionHeader()),
    );
  }
}

class _L2GroupedCard extends StatelessWidget {
  const _L2GroupedCard({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final bool light = AppColors.isLight;
    return Material(
      color: light ? AppColors.youthSurface : AppColors.elevatedSurface,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadii.card),
        side: BorderSide(
          color: light
              ? AppColors.glassOpaqueBorder
              : AppColors.borderHairline6,
          width: 1.0,
        ),
      ),
      child: Column(mainAxisSize: MainAxisSize.min, children: children),
    );
  }
}

class _CardInnerDivider extends StatelessWidget {
  const _CardInnerDivider();

  @override
  Widget build(BuildContext context) {
    return Divider(
      height: 1.0,
      thickness: 1.0,
      color: AppColors.borderHairline6,
    );
  }
}

class _L2NavRow extends StatelessWidget {
  const _L2NavRow({
    required this.icon,
    required this.title,
    this.subtitle,
    this.valueText,
    this.onTap,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final String? valueText;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final bool hasValue = valueText != null && valueText!.isNotEmpty;
    return InkWell(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: AppSpacing.minTouchTarget),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical: AppSpacing.md,
          ),
          child: Row(
            children: <Widget>[
              Icon(icon, size: 18.0, color: AppColors.secondaryText),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    Text(
                      title,
                      style: TextStyle(
                        fontFamily: AppTypography.sansFamily,
                        fontSize: 15.0,
                        fontWeight: FontWeight.w600,
                        color: AppColors.ivoryText,
                      ),
                    ),
                    if (subtitle != null && subtitle!.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 2.0),
                      Text(
                        subtitle!,
                        style: AppTypography.bodySecondary(fontSize: 13.5),
                      ),
                    ],
                  ],
                ),
              ),
              if (hasValue) ...<Widget>[
                const SizedBox(width: AppSpacing.sm),
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 145.0),
                  child: Text(
                    valueText!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.right,
                    style: AppTypography.bodySecondary(fontSize: 14.0),
                  ),
                ),
              ],
              const SizedBox(width: AppSpacing.xs),
              Icon(
                LucideIcons.chevron_right,
                size: 18.0,
                color: AppColors.secondaryText,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Inline 3-segment selector for grammatical gender (`Féminin` / `Masculin` /
/// `Neutre`), replacing the full-screen `094_Genre` detour inside Réglages.
class _L2GenderRow extends StatelessWidget {
  const _L2GenderRow({required this.selectedIndex, this.onChanged});

  static const List<String> _labels = <String>[
    'Féminin',
    'Masculin',
    'Neutre',
  ];

  final int selectedIndex;
  final ValueChanged<int>? onChanged;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.md,
        AppSpacing.lg,
        AppSpacing.md,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Icon(LucideIcons.users, size: 18.0, color: AppColors.secondaryText),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Text(
                  'Genre des textes',
                  style: TextStyle(
                    fontFamily: AppTypography.sansFamily,
                    fontSize: 15.0,
                    fontWeight: FontWeight.w600,
                    color: AppColors.ivoryText,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: <Widget>[
              for (int i = 0; i < _labels.length; i++) ...<Widget>[
                if (i > 0) const SizedBox(width: AppSpacing.xs),
                Expanded(
                  child: _SegmentPill(
                    label: _labels[i],
                    selected: selectedIndex == i,
                    onTap: onChanged == null ? null : () => onChanged!(i),
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class _SegmentPill extends StatelessWidget {
  const _SegmentPill({
    required this.label,
    required this.selected,
    this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final Color fg = selected ? AppColors.onPrimaryAction : AppColors.ivoryText;
    return Semantics(
      button: true,
      selected: selected,
      label: 'Genre $label',
      excludeSemantics: true,
      child: Material(
        color: selected ? AppColors.primaryAction : AppColors.surfaceLight4,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12.0),
          side: BorderSide(
            color: selected ? Colors.transparent : AppColors.borderInput8,
          ),
        ),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12.0),
          child: SizedBox(
            height: AppSpacing.minTouchTarget,
            child: Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4.0),
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    label,
                    maxLines: 1,
                    style: TextStyle(
                      fontFamily: AppTypography.sansFamily,
                      fontSize: 13.5,
                      fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                      color: fg,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _L2LegalBlock extends StatelessWidget {
  const _L2LegalBlock({
    required this.icon,
    required this.title,
    required this.body,
  });

  final IconData icon;
  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Icon(icon, size: 17.0, color: AppColors.linkBlue),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontFamily: AppTypography.sansFamily,
                    fontSize: 15.0,
                    fontWeight: FontWeight.w700,
                    color: AppColors.ivoryText,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(body, style: AppTypography.bodySecondary(fontSize: 13.5)),
        ],
      ),
    );
  }
}

/// Auto / Clair / Sombre selector.
class _L2ThemeRow extends StatelessWidget {
  const _L2ThemeRow({required this.selectedIndex, this.onChanged});

  static const List<({String label, IconData icon, int prefIndex})> _options =
      <({String label, IconData icon, int prefIndex})>[
        (label: 'Auto', icon: LucideIcons.smartphone, prefIndex: 0),
        (label: 'Clair', icon: LucideIcons.sun, prefIndex: 2),
        (label: 'Sombre', icon: LucideIcons.moon, prefIndex: 3),
      ];

  final int selectedIndex;
  final ValueChanged<int>? onChanged;

  bool _isSelected(int prefIndex) {
    if (prefIndex == 0) {
      return selectedIndex == 0 || selectedIndex == 1;
    }
    return selectedIndex == prefIndex;
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            'Thème',
            style: AppTypography.body().copyWith(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            'Auto suit le réglage du téléphone.',
            style: AppTypography.bodySecondary(fontSize: 13.0),
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: <Widget>[
              for (int i = 0; i < _options.length; i++) ...<Widget>[
                if (i > 0) const SizedBox(width: AppSpacing.xs),
                Expanded(
                  child: _ThemeTile(
                    icon: _options[i].icon,
                    label: _options[i].label,
                    selected: _isSelected(_options[i].prefIndex),
                    onTap: onChanged == null
                        ? null
                        : () => onChanged!(_options[i].prefIndex),
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class _ThemeTile extends StatelessWidget {
  const _ThemeTile({
    required this.icon,
    required this.label,
    required this.selected,
    this.onTap,
  });

  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final Color fg = selected ? AppColors.onPrimaryAction : AppColors.ivoryText;
    return Semantics(
      button: true,
      selected: selected,
      label: 'Thème $label',
      excludeSemantics: true,
      child: Material(
        color: selected ? AppColors.primaryAction : AppColors.surfaceLight4,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16.0),
          side: BorderSide(
            color: selected ? Colors.transparent : AppColors.borderInput8,
          ),
        ),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(16.0),
          child: SizedBox(
            height: 64.0,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: <Widget>[
                Icon(icon, size: 20.0, color: fg),
                const SizedBox(height: 4.0),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4.0),
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      label,
                      maxLines: 1,
                      textScaler: MediaQuery.textScalerOf(
                        context,
                      ).clamp(maxScaleFactor: 1.2),
                      style: TextStyle(
                        fontFamily: AppTypography.sansFamily,
                        fontSize: 13.0,
                        fontWeight:
                            selected ? FontWeight.w700 : FontWeight.w500,
                        color: fg,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _L2SwitchRow extends StatelessWidget {
  const _L2SwitchRow({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final bool value;
  final ValueChanged<bool>? onChanged;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onChanged == null ? null : () => onChanged!(!value),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.sm,
          AppSpacing.xs,
          AppSpacing.sm,
        ),
        child: Row(
          children: <Widget>[
            Icon(icon, size: 18.0, color: AppColors.secondaryText),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Text(
                    title,
                    style: TextStyle(
                      fontFamily: AppTypography.sansFamily,
                      fontSize: 15.0,
                      fontWeight: FontWeight.w600,
                      color: AppColors.ivoryText,
                    ),
                  ),
                  const SizedBox(height: 2.0),
                  Text(
                    subtitle,
                    style: AppTypography.bodySecondary(fontSize: 14.0),
                  ),
                ],
              ),
            ),
            CompactSwitch(
              value: value,
              semanticLabel: title,
              onChanged: onChanged,
            ),
          ],
        ),
      ),
    );
  }
}
