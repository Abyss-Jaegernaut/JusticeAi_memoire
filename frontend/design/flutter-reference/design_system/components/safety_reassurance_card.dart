import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_typography.dart';
import 'liquid_glass.dart';

/// « Vous êtes en sécurité ici » glass card under the home composer.
///
/// A calm breathing animation (shield and halo, 3.2 s loop) signals that the
/// space is protected; it stops when the system asks to reduce motion.
class SafetyReassuranceCard extends StatefulWidget {
  const SafetyReassuranceCard({
    super.key,
    this.title = 'Vous êtes en sécurité ici.',
    this.subtitle = 'Parlez ou écrivez à votre rythme.',
    this.forceOpaque = false,
  });

  final String title;
  final String subtitle;
  final bool forceOpaque;

  @override
  State<SafetyReassuranceCard> createState() => _SafetyReassuranceCardState();
}

class _SafetyReassuranceCardState extends State<SafetyReassuranceCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _breath = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 3200),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _breath
        ..stop()
        ..value = 0.5;
    } else if (!_breath.isAnimating) {
      _breath.repeat();
    }
  }

  @override
  void dispose() {
    _breath.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return LiquidGlass(
      borderRadius: 22.0,
      forceOpaque: widget.forceOpaque,
      child: Stack(
        children: <Widget>[
          // Soft drifting halo behind the shield.
          Positioned(
            right: -24.0,
            top: -30.0,
            child: IgnorePointer(
              child: ExcludeSemantics(
                child: AnimatedBuilder(
                  animation: _breath,
                  builder: (BuildContext context, _) {
                    final double t =
                        0.5 + 0.5 * math.sin(_breath.value * 2 * math.pi);
                    return Container(
                      width: 104.0 + 16.0 * t,
                      height: 104.0 + 16.0 * t,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: AppColors.accentBlueSoft.withValues(
                          alpha: 0.08 + 0.08 * t,
                        ),
                      ),
                    );
                  },
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 14.0,
              vertical: 12.0,
            ),
            child: Row(
              children: <Widget>[
                Container(
                  width: 34.0,
                  height: 34.0,
                  decoration: BoxDecoration(
                    color: AppColors.accentBlueSoft,
                    shape: BoxShape.circle,
                  ),
                  child: Center(
                    child: Icon(
                      LucideIcons.heart_handshake,
                      size: 18.0,
                      color: AppColors.onPrimaryAction,
                    ),
                  ),
                ),
                const SizedBox(width: 12.0),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      Text(
                        widget.title,
                        style: TextStyle(
                          fontFamily: AppTypography.sansFamily,
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.ivoryText,
                          height: 1.25,
                        ),
                      ),
                      const SizedBox(height: 2.0),
                      Text(
                        widget.subtitle,
                        style: TextStyle(
                          fontFamily: AppTypography.sansFamily,
                          fontSize: 13.0,
                          fontWeight: FontWeight.w400,
                          color: AppColors.secondaryText,
                          height: 1.3,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 10.0),
                AnimatedBuilder(
                  animation: _breath,
                  builder: (BuildContext context, Widget? child) {
                    final double t =
                        0.5 + 0.5 * math.sin(_breath.value * 2 * math.pi);
                    return Transform.scale(
                      scale: 0.94 + 0.12 * t,
                      child: Opacity(opacity: 0.7 + 0.3 * t, child: child),
                    );
                  },
                  child: Icon(
                    LucideIcons.shield_check,
                    size: 26.0,
                    color: AppColors.accentBlueSoft,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
