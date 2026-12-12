import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_motion.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';

/// Venice-proportioned compact pill switch (`32x18dp` visual track with
/// `14dp` thumb) centered inside an accessible `48x48dp` hit target.
class CompactSwitch extends StatelessWidget {
  const CompactSwitch({
    super.key,
    required this.value,
    required this.onChanged,
    this.semanticLabel,
  });

  final bool value;
  final ValueChanged<bool>? onChanged;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final Duration duration = AppMotion.resolve(
      context,
      const Duration(milliseconds: 160),
    );
    final bool enabled = onChanged != null;

    return Semantics(
      toggled: value,
      enabled: enabled,
      label: semanticLabel,
      child: InkResponse(
        onTap: enabled ? () => onChanged!(!value) : null,
        radius: 24.0,
        child: SizedBox(
          width: AppSpacing.minTouchTarget,
          height: AppSpacing.minTouchTarget,
          child: Center(
            child: AnimatedContainer(
              duration: duration,
              curve: AppMotion.defaultCurve,
              width: 32.0,
              height: 18.0,
              padding: const EdgeInsets.all(2.0),
              decoration: BoxDecoration(
                color: value
                    ? AppColors.primaryAction
                    : (AppColors.isLight
                          ? const Color(0x3D000000)
                          : AppColors.borderInput8),
                borderRadius: BorderRadius.circular(AppRadii.pill),
                border: Border.all(
                  color: value
                      ? AppColors.primaryAction
                      : AppColors.borderHairline6,
                  width: 1.0,
                ),
              ),
              child: AnimatedAlign(
                duration: duration,
                curve: AppMotion.defaultCurve,
                alignment: value ? Alignment.centerRight : Alignment.centerLeft,
                child: Container(
                  width: 14.0,
                  height: 14.0,
                  decoration: BoxDecoration(
                    color: enabled
                        ? AppColors.onPrimaryAction
                        : AppColors.secondaryText,
                    shape: BoxShape.circle,
                    boxShadow: AppColors.isLight
                        ? const <BoxShadow>[
                            BoxShadow(
                              color: Color(0x29000000),
                              blurRadius: 2.0,
                              offset: Offset(0.0, 1.0),
                            ),
                          ]
                        : null,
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
