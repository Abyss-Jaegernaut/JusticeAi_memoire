import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

enum IvorianKeyboardMode { azerty, numericShuffled }

class _ToneKeySpec {
  const _ToneKeySpec({
    required this.combiningChar,
    required this.displayCap,
    required this.semanticLabel,
  });

  final String combiningChar;
  final String displayCap;
  final String semanticLabel;
}

/// Built-in privacy-first offline keyboard (`SEC-21`, `SEC-57`, `UX-01`).
///
/// Provides French AZERTY + dedicated Ivorian letters (`ɛ`, `ɔ`, `ŋ`,
/// `Ɛ`, `Ɔ`, `Ŋ`) + combining tone diacritics (`́`, `̀`, `̂`, `̃`, `̄`, `̌`),
/// plus an optional shuffled numeric PIN mode (`IvorianKeyboardMode.numericShuffled`)
/// with zero OS IME learning or telemetry.
class BuiltInIvorianKeyboard extends StatefulWidget {
  const BuiltInIvorianKeyboard({
    super.key,
    this.controller,
    this.mode = IvorianKeyboardMode.azerty,
    this.onCharacter,
    this.onBackspace,
    this.onSpace,
    this.onSubmit,
    this.submitLabel = 'Valider',
    this.random,
  });

  final TextEditingController? controller;
  final IvorianKeyboardMode mode;
  final ValueChanged<String>? onCharacter;
  final VoidCallback? onBackspace;
  final VoidCallback? onSpace;
  final VoidCallback? onSubmit;
  final String submitLabel;
  final math.Random? random;

  @override
  State<BuiltInIvorianKeyboard> createState() => _BuiltInIvorianKeyboardState();
}

class _BuiltInIvorianKeyboardState extends State<BuiltInIvorianKeyboard> {
  static const List<String> _ivorianLower = <String>['ɛ', 'ɔ', 'ŋ'];
  static const List<String> _ivorianUpper = <String>['Ɛ', 'Ɔ', 'Ŋ'];

  static const List<String> _frenchAccents = <String>[
    'é',
    'è',
    'ê',
    'à',
    'ç',
    'ù',
  ];

  static const List<_ToneKeySpec> _toneKeys = <_ToneKeySpec>[
    _ToneKeySpec(
      combiningChar: '\u0301',
      displayCap: '\u25CC\u0301',
      semanticLabel: 'Ton haut',
    ),
    _ToneKeySpec(
      combiningChar: '\u0300',
      displayCap: '\u25CC\u0300',
      semanticLabel: 'Ton bas',
    ),
    _ToneKeySpec(
      combiningChar: '\u0302',
      displayCap: '\u25CC\u0302',
      semanticLabel: 'Ton circonflexe',
    ),
    _ToneKeySpec(
      combiningChar: '\u0303',
      displayCap: '\u25CC\u0303',
      semanticLabel: 'Ton nasal',
    ),
    _ToneKeySpec(
      combiningChar: '\u0304',
      displayCap: '\u25CC\u0304',
      semanticLabel: 'Ton moyen',
    ),
    _ToneKeySpec(
      combiningChar: '\u030C',
      displayCap: '\u25CC\u030C',
      semanticLabel: 'Ton modulé',
    ),
  ];

  static const List<String> _row1 = <String>[
    'a',
    'z',
    'e',
    'r',
    't',
    'y',
    'u',
    'i',
    'o',
    'p',
  ];
  static const List<String> _row2 = <String>[
    'q',
    's',
    'd',
    'f',
    'g',
    'h',
    'j',
    'k',
    'l',
    'm',
  ];
  static const List<String> _row3 = <String>[
    'w',
    'x',
    'c',
    'v',
    'b',
    'n',
    '\'',
    '-',
  ];

  bool _uppercase = false;
  bool _showFrenchAccents = false;
  late List<String> _shuffledDigits;

  @override
  void initState() {
    super.initState();
    _shuffleDigits();
  }

  @override
  void didUpdateWidget(covariant BuiltInIvorianKeyboard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.mode != widget.mode &&
        widget.mode == IvorianKeyboardMode.numericShuffled) {
      _shuffleDigits();
    }
  }

  /// Standard phone order (1 2 3 / 4 5 6 / 7 8 9 / 0) unless a [random]
  /// source is given, in which case the digits are shuffled.
  void _shuffleDigits() {
    final List<String> digits = <String>[
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '0',
    ];
    final math.Random? rng = widget.random;
    if (rng != null) {
      for (int i = digits.length - 1; i > 0; i--) {
        final int j = rng.nextInt(i + 1);
        final String tmp = digits[i];
        digits[i] = digits[j];
        digits[j] = tmp;
      }
    }
    _shuffledDigits = digits;
  }

  void _insertText(String text) {
    final TextEditingController? controller = widget.controller;
    if (controller != null) {
      final TextSelection selection = controller.selection;
      final String current = controller.text;
      final int start = selection.isValid && selection.start >= 0
          ? selection.start
          : current.length;
      final int end = selection.isValid && selection.end >= 0
          ? selection.end
          : current.length;
      final String updated = current.replaceRange(start, end, text);
      controller.value = TextEditingValue(
        text: updated,
        selection: TextSelection.collapsed(offset: start + text.length),
      );
    }
    widget.onCharacter?.call(text);
  }

  void _handleBackspace() {
    final TextEditingController? controller = widget.controller;
    if (controller != null && controller.text.isNotEmpty) {
      final TextSelection selection = controller.selection;
      final String current = controller.text;
      final int start = selection.isValid && selection.start >= 0
          ? selection.start
          : current.length;
      final int end = selection.isValid && selection.end >= 0
          ? selection.end
          : current.length;
      if (start != end) {
        final String updated = current.replaceRange(start, end, '');
        controller.value = TextEditingValue(
          text: updated,
          selection: TextSelection.collapsed(offset: start),
        );
      } else if (start > 0) {
        final int removeStart = start - 1;
        final String updated = current.replaceRange(removeStart, start, '');
        controller.value = TextEditingValue(
          text: updated,
          selection: TextSelection.collapsed(offset: removeStart),
        );
      }
    }
    widget.onBackspace?.call();
  }

  void _handleSpace() {
    _insertText(' ');
    widget.onSpace?.call();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.xs,
        AppSpacing.sm,
        AppSpacing.xs,
        AppSpacing.sm,
      ),
      decoration: BoxDecoration(
        color: AppColors.panelBg,
        border: Border(
          top: BorderSide(color: AppColors.borderHairline6, width: 1.0),
        ),
      ),
      child: widget.mode == IvorianKeyboardMode.numericShuffled
          ? _buildShuffledNumericPad()
          : _buildAzertyLayout(),
    );
  }

  Widget _buildShuffledNumericPad() {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        _buildNumericRow(_shuffledDigits.sublist(0, 3)),
        const SizedBox(height: AppSpacing.xs),
        _buildNumericRow(_shuffledDigits.sublist(3, 6)),
        const SizedBox(height: AppSpacing.xs),
        _buildNumericRow(_shuffledDigits.sublist(6, 9)),
        const SizedBox(height: AppSpacing.xs),
        Row(
          children: <Widget>[
            Expanded(
              child: _KeyButton(
                semanticLabel: 'Effacer',
                isUtility: true,
                onTap: _handleBackspace,
                child: Icon(
                  LucideIcons.delete,
                  size: 18.0,
                  color: AppColors.ivoryText,
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.xs),
            Expanded(
              child: _KeyButton(
                semanticLabel: _shuffledDigits[9],
                onTap: () => _insertText(_shuffledDigits[9]),
                child: Text(_shuffledDigits[9], style: _keyTextStyle()),
              ),
            ),
            const SizedBox(width: AppSpacing.xs),
            Expanded(
              child: _KeyButton(
                semanticLabel: widget.submitLabel,
                isPrimary: true,
                onTap: widget.onSubmit ?? () {},
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    widget.submitLabel,
                    style: AppTypography.buttonLabel(),
                  ),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildNumericRow(List<String> digits) {
    return Row(
      children: <Widget>[
        for (int i = 0; i < digits.length; i++) ...<Widget>[
          Expanded(
            child: _KeyButton(
              semanticLabel: digits[i],
              onTap: () => _insertText(digits[i]),
              child: Text(digits[i], style: _keyTextStyle()),
            ),
          ),
          if (i < digits.length - 1) const SizedBox(width: AppSpacing.xs),
        ],
      ],
    );
  }

  Widget _buildAzertyLayout() {
    final List<String> ivorianKeys = _uppercase ? _ivorianUpper : _ivorianLower;

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        // Dedicated Ivorian letters (ɛ/Ɛ, ɔ/Ɔ, ŋ/Ŋ) + combining tones row
        Row(
          children: <Widget>[
            for (final String ch in ivorianKeys) ...<Widget>[
              Expanded(
                child: _KeyButton(
                  semanticLabel: 'Caractère $ch',
                  onTap: () => _insertText(ch),
                  child: Text(ch, style: _keyTextStyle()),
                ),
              ),
              const SizedBox(width: 2.0),
            ],
            for (int i = 0; i < _toneKeys.length; i++) ...<Widget>[
              Expanded(
                child: _KeyButton(
                  semanticLabel: _toneKeys[i].semanticLabel,
                  isUtility: true,
                  onTap: () => _insertText(_toneKeys[i].combiningChar),
                  child: Text(
                    _toneKeys[i].displayCap,
                    style: TextStyle(
                      fontFamily: AppTypography.sansFamily,
                      fontSize: 15.0,
                      fontWeight: FontWeight.w600,
                      color: AppColors.linkBlue,
                    ),
                  ),
                ),
              ),
              if (i < _toneKeys.length - 1) const SizedBox(width: 2.0),
            ],
          ],
        ),
        if (_showFrenchAccents) ...<Widget>[
          const SizedBox(height: AppSpacing.xs),
          _buildAlphaRow(_frenchAccents),
        ],
        const SizedBox(height: AppSpacing.xs),
        _buildAlphaRow(_row1),
        const SizedBox(height: AppSpacing.xs),
        _buildAlphaRow(_row2),
        const SizedBox(height: AppSpacing.xs),
        Row(
          children: <Widget>[
            Expanded(
              flex: 14,
              child: _KeyButton(
                semanticLabel: _uppercase
                    ? 'Désactiver majuscules'
                    : 'Activer majuscules',
                isUtility: true,
                isActive: _uppercase,
                onTap: () => setState(() => _uppercase = !_uppercase),
                child: Icon(
                  LucideIcons.arrow_big_up,
                  size: 18.0,
                  color: _uppercase ? AppColors.linkBlue : AppColors.ivoryText,
                ),
              ),
            ),
            const SizedBox(width: 2.0),
            for (final String ch in _row3) ...<Widget>[
              Expanded(
                flex: 10,
                child: _KeyButton(
                  semanticLabel: _uppercase ? ch.toUpperCase() : ch,
                  onTap: () => _insertText(_uppercase ? ch.toUpperCase() : ch),
                  child: Text(
                    _uppercase ? ch.toUpperCase() : ch,
                    style: _keyTextStyle(),
                  ),
                ),
              ),
              const SizedBox(width: 2.0),
            ],
            Expanded(
              flex: 14,
              child: _KeyButton(
                semanticLabel: 'Effacer',
                isUtility: true,
                onTap: _handleBackspace,
                child: Icon(
                  LucideIcons.delete,
                  size: 18.0,
                  color: AppColors.ivoryText,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.xs),
        Row(
          children: <Widget>[
            Expanded(
              flex: 2,
              child: _KeyButton(
                semanticLabel: 'Accents français',
                isUtility: true,
                isActive: _showFrenchAccents,
                onTap: () =>
                    setState(() => _showFrenchAccents = !_showFrenchAccents),
                child: Text(
                  'éàç',
                  style: TextStyle(
                    fontFamily: AppTypography.sansFamily,
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                    color: _showFrenchAccents
                        ? AppColors.linkBlue
                        : AppColors.ivoryText,
                  ),
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.xs),
            Expanded(
              flex: 4,
              child: _KeyButton(
                semanticLabel: 'Espace',
                isUtility: true,
                onTap: _handleSpace,
                child: Text(
                  'Espace',
                  style: TextStyle(
                    fontFamily: AppTypography.sansFamily,
                    fontSize: 13.5,
                    fontWeight: FontWeight.w500,
                    color: AppColors.ivoryText,
                  ),
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.xs),
            Expanded(
              flex: 3,
              child: _KeyButton(
                semanticLabel: widget.submitLabel,
                isPrimary: true,
                onTap: widget.onSubmit ?? () {},
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      Text(
                        widget.submitLabel,
                        style: AppTypography.buttonLabel(),
                      ),
                      const SizedBox(width: 4.0),
                      Icon(
                        LucideIcons.corner_down_left,
                        size: 16.0,
                        color: AppColors.onPrimaryAction,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildAlphaRow(List<String> keys) {
    return Row(
      children: <Widget>[
        for (int i = 0; i < keys.length; i++) ...<Widget>[
          Expanded(
            child: _KeyButton(
              semanticLabel: _uppercase ? keys[i].toUpperCase() : keys[i],
              onTap: () =>
                  _insertText(_uppercase ? keys[i].toUpperCase() : keys[i]),
              child: Text(
                _uppercase ? keys[i].toUpperCase() : keys[i],
                style: _keyTextStyle(),
              ),
            ),
          ),
          if (i < keys.length - 1) const SizedBox(width: 2.0),
        ],
      ],
    );
  }

  TextStyle _keyTextStyle() => TextStyle(
    fontFamily: AppTypography.sansFamily,
    fontSize: 16.0,
    fontWeight: FontWeight.w500,
    color: AppColors.ivoryText,
  );
}

class _KeyButton extends StatelessWidget {
  const _KeyButton({
    required this.semanticLabel,
    required this.onTap,
    required this.child,
    this.isUtility = false,
    this.isPrimary = false,
    this.isActive = false,
  });

  final String semanticLabel;
  final VoidCallback onTap;
  final Widget child;
  final bool isUtility;
  final bool isPrimary;
  final bool isActive;

  @override
  Widget build(BuildContext context) {
    final Color bgColor = isPrimary
        ? AppColors.primaryAction
        : (isActive
              ? AppColors.advisoryBadgeBg
              : (isUtility
                    ? AppColors.progressTrack
                    : AppColors.elevatedSurface));

    return Semantics(
      button: true,
      label: semanticLabel,
      child: Material(
        color: bgColor,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadii.row),
          side: BorderSide(
            color: isActive ? AppColors.linkBlue : AppColors.borderHairline6,
            width: 1.0,
          ),
        ),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(AppRadii.row),
          child: ConstrainedBox(
            constraints: const BoxConstraints(
              minHeight: AppSpacing.minTouchTarget,
            ),
            child: Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2.0),
                child: child,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
