import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// Privacy-hardened text field (`SEC-21`, `SEC-23`, `UX-01`).
///
/// Disables OS IME personalized learning, autocorrect, suggestions, and
/// autofill hints unconditionally. When [disableCopy] is `true`, suppresses
/// text selection handles and the copy/paste context menu.
class SafeTextField extends StatelessWidget {
  const SafeTextField({
    super.key,
    this.controller,
    this.focusNode,
    this.hintText,
    this.semanticLabel,
    this.disableCopy = true,
    this.useBuiltInKeyboard = false,
    this.obscureText = false,
    this.readOnly = false,
    this.maxLength,
    this.minLines = 1,
    this.maxLines = 5,
    this.keyboardType = TextInputType.multiline,
    this.onChanged,
    this.onSubmitted,
    this.onTap,
  });

  final TextEditingController? controller;
  final FocusNode? focusNode;
  final String? hintText;
  final String? semanticLabel;
  final bool disableCopy;
  final bool useBuiltInKeyboard;
  final bool obscureText;
  final bool readOnly;
  final int? maxLength;
  final int minLines;
  final int maxLines;
  final TextInputType keyboardType;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      textField: true,
      label: semanticLabel ?? hintText,
      child: TextField(
        controller: controller,
        focusNode: focusNode,
        enableIMEPersonalizedLearning: false,
        autocorrect: false,
        enableSuggestions: false,
        autofillHints: const <String>[],
        obscureText: obscureText,
        readOnly: readOnly,
        showCursor: true,
        keyboardType: useBuiltInKeyboard ? TextInputType.none : keyboardType,
        maxLength: maxLength,
        minLines: obscureText ? 1 : minLines,
        maxLines: obscureText ? 1 : maxLines,
        selectionControls: disableCopy ? emptyTextSelectionControls : null,
        contextMenuBuilder: disableCopy
            ? (BuildContext _, EditableTextState _) => const SizedBox.shrink()
            : null,
        onChanged: onChanged,
        onSubmitted: onSubmitted,
        onTap: onTap,
        style: AppTypography.body(),
        cursorColor: AppColors.linkBlue,
        decoration: InputDecoration(
          hintText: hintText,
          hintStyle: AppTypography.bodySecondary(),
          filled: true,
          fillColor: AppColors.elevatedSurface,
          contentPadding: const EdgeInsets.all(AppSpacing.lg),
          counterStyle: AppTypography.bodySecondary(fontSize: 12.5),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(AppRadii.card),
            borderSide: BorderSide(
              color: AppColors.borderHairline6,
              width: 1.0,
            ),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(AppRadii.card),
            borderSide: BorderSide(color: AppColors.linkBlue, width: 1.0),
          ),
        ),
      ),
    );
  }
}
