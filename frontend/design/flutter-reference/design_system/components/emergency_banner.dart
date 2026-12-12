import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// One emergency number shown in the emergency numbers sheet: the number to
/// dial, who it reaches, and in which situation to call it.
typedef EmergencyNumberEntry = ({String dialNumber, String title, String note});

/// Verified emergency numbers for Côte d'Ivoire, with clear situation labels.
const List<EmergencyNumberEntry> allEmergencyNumbers = <EmergencyNumberEntry>[
  (
    dialNumber: '1308',
    title: 'Violences basées sur le genre · 1308',
    note: 'Gratuit. Écoute confidentielle et orientation.',
  ),
  (
    dialNumber: '116',
    title: 'Enfant en danger · 116',
    note: 'Protection de l\'enfance (gratuité à vérifier).',
  ),
  (
    dialNumber: '170',
    title: 'Danger immédiat · Police (110 · 111 · 170)',
    note: 'Intervention d\'urgence en cas de menace immédiate.',
  ),
  (
    dialNumber: '185',
    title: 'Urgence médicale · SAMU (185)',
    note: 'Blessures, soins urgents et secours médical.',
  ),
  (
    dialNumber: '180',
    title: 'Secours et incendie · Pompiers (180)',
    note: 'GSPM — secours d\'urgence.',
  ),
];

/// Opens the clean full-width bottom sheet listing every emergency number by
/// situation. Picking an entry calls [onNumberTap] with its dial number (which
/// routes to `AvantAppel` — never auto-dials).
Future<void> showEmergencyNumbersSheet(
  BuildContext context, {
  required void Function(String number) onNumberTap,
}) async {
  final String? selected = await showModalBottomSheet<String>(
    context: context,
    backgroundColor: AppColors.panelBg,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(
        top: Radius.circular(AppRadii.sheetTop),
      ),
    ),
    builder: (BuildContext sheetContext) {
      return SafeArea(
        top: false,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              const SizedBox(height: AppSpacing.sm),
              Container(
                width: 36.0,
                height: 4.0,
                decoration: BoxDecoration(
                  color: AppColors.borderInput8,
                  borderRadius: BorderRadius.circular(AppRadii.pill),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg,
                  AppSpacing.md,
                  AppSpacing.lg,
                  AppSpacing.xs,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      'Qui appeler en urgence ?',
                      style: AppTypography.pageTitle(),
                    ),
                    const SizedBox(height: 2.0),
                    Text(
                      'Choisissez selon votre situation. Aucun appel ne part sans votre accord.',
                      style: AppTypography.bodySecondary(fontSize: 13.5),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.xs),
              for (final EmergencyNumberEntry entry in allEmergencyNumbers)
                InkWell(
                  onTap: () => Navigator.of(sheetContext).pop(entry.dialNumber),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.lg,
                      vertical: AppSpacing.sm + 2.0,
                    ),
                    child: Row(
                      children: <Widget>[
                        Icon(
                          LucideIcons.phone,
                          size: 18.0,
                          color: AppColors.emergencyRed,
                        ),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: <Widget>[
                              Text(
                                entry.title,
                                style: AppTypography.body().copyWith(
                                  fontSize: 15.0,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              Text(
                                entry.note,
                                style: AppTypography.bodySecondary(
                                  fontSize: 13.0,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          LucideIcons.chevron_right,
                          size: 18.0,
                          color: AppColors.secondaryText,
                        ),
                      ],
                    ),
                  ),
                ),
              const SizedBox(height: AppSpacing.md),
            ],
          ),
        ),
      );
    },
  );
  if (selected != null) {
    onNumberTap(selected);
  }
}
