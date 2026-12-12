import 'package:flutter/material.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';
import 'glass_surface.dart';

/// Docked Venice-style bottom glass input card (`ACC-01`).
///
/// Supports two modes:
/// - **Tap-trigger mode** (when [controller] is null): tapping `"Racontez ici,
///   avec vos mots"` invokes [onTextTap].
/// - **Live inline chat mode** (when [controller] is provided): the user types
///   directly inside the frosted glass card (with IME personalized learning,
///   suggestions, autocorrect, and autofill disabled per `SEC-21`). When text
///   is entered, the right circular ivory button switches from the mic to an
///   upward send arrow; pressing it or submitting invokes [onSend].
///
/// Strictly ZERO paperclip/attachment icon.
class GlassInputCard extends StatefulWidget {
  const GlassInputCard({
    super.key,
    this.hintText = 'Racontez ici, avec vos mots',
    this.speakLabel = 'Appuyez pour parler',
    this.sendLabel = 'Envoyer',
    this.onTextTap,
    required this.onSituationsTap,
    required this.onMicTap,
    this.controller,
    this.onSend,
    this.onKeyboardToggle,
    this.isKeyboardActive = false,
    this.readOnly = false,
    this.forceOpaque = false,
    this.isRecording = false,
    this.recordingElapsed = Duration.zero,
    this.onStopRecording,
    this.compactPill = false,
  });

  final String hintText;
  final String speakLabel;
  final String sendLabel;
  final VoidCallback? onTextTap;
  final VoidCallback onSituationsTap;
  final VoidCallback onMicTap;
  final TextEditingController? controller;
  final ValueChanged<String>? onSend;
  final VoidCallback? onKeyboardToggle;
  final bool isKeyboardActive;
  final bool readOnly;
  final bool forceOpaque;

  /// When true, renders an inline voice-note recording row (like a chat
  /// app's voice message) instead of the text field, with a live timer and
  /// a stop button — no separate full-screen listening takeover.
  final bool isRecording;
  final Duration recordingElapsed;
  final VoidCallback? onStopRecording;

  /// When true, renders the sleek single-row pill chat bar (left pencil or
  /// keyboard icon, center live input field, right luminous cool-blue
  /// circular mic/send button).
  final bool compactPill;

  @override
  State<GlassInputCard> createState() => _GlassInputCardState();
}

class _GlassInputCardState extends State<GlassInputCard>
    with SingleTickerProviderStateMixin {
  bool _hasText = false;
  late final AnimationController _recordingPulse;
  final FocusNode _focusNode = FocusNode();

  @override
  void initState() {
    super.initState();
    _hasText = widget.controller?.text.trim().isNotEmpty ?? false;
    widget.controller?.addListener(_onTextChanged);
    _recordingPulse = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..repeat(reverse: true);
  }

  @override
  void didUpdateWidget(covariant GlassInputCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.controller != widget.controller) {
      oldWidget.controller?.removeListener(_onTextChanged);
      _hasText = widget.controller?.text.trim().isNotEmpty ?? false;
      widget.controller?.addListener(_onTextChanged);
    }
  }

  @override
  void dispose() {
    widget.controller?.removeListener(_onTextChanged);
    _recordingPulse.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  String _formatElapsed(Duration d) {
    final int minutes = d.inMinutes;
    final int seconds = d.inSeconds % 60;
    return '$minutes:${seconds.toString().padLeft(2, '0')}';
  }

  void _onTextChanged() {
    final bool next = widget.controller?.text.trim().isNotEmpty ?? false;
    if (next != _hasText && mounted) {
      setState(() => _hasText = next);
    }
  }

  void _submitCurrentText() {
    final String text = widget.controller?.text.trim() ?? '';
    if (text.isEmpty) return;
    widget.onSend?.call(text);
  }

  Widget _buildCompactPill(BuildContext context, bool inlineEditable) {
    return GlassSurface(
      borderRadius: 32.0,
      borderColor: AppColors.borderInput8,
      forceOpaque: widget.forceOpaque,
      padding: const EdgeInsets.fromLTRB(6.0, 4.0, 6.0, 4.0),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 54.0),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: <Widget>[
            if (widget.isRecording)
              SizedBox(
                width: AppSpacing.minTouchTarget,
                height: AppSpacing.minTouchTarget,
                child: Center(
                  child: AnimatedBuilder(
                    animation: _recordingPulse,
                    builder: (BuildContext context, Widget? child) {
                      return Opacity(
                        opacity: 0.4 + (_recordingPulse.value * 0.6),
                        child: child,
                      );
                    },
                    child: Icon(
                      LucideIcons.mic,
                      size: 18.0,
                      color: AppColors.emergencyRed,
                    ),
                  ),
                ),
              )
            else if (widget.onKeyboardToggle != null)
              Semantics(
                button: true,
                label: 'Clavier intégré discret',
                child: Tooltip(
                  message: 'Clavier intégré discret',
                  child: InkWell(
                    onTap: widget.onKeyboardToggle,
                    borderRadius: BorderRadius.circular(AppRadii.pill),
                    child: SizedBox(
                      width: AppSpacing.minTouchTarget,
                      height: AppSpacing.minTouchTarget,
                      child: Center(
                        child: Icon(
                          LucideIcons.keyboard,
                          size: 20.0,
                          color: widget.isKeyboardActive
                              ? AppColors.linkBlue
                              : AppColors.secondaryText,
                        ),
                      ),
                    ),
                  ),
                ),
              )
            else
              Semantics(
                button: true,
                label: 'Écrire votre question',
                child: InkWell(
                  onTap: () {
                    if (inlineEditable) {
                      _focusNode.requestFocus();
                    } else {
                      widget.onTextTap?.call();
                    }
                  },
                  borderRadius: BorderRadius.circular(AppRadii.pill),
                  child: SizedBox(
                    width: AppSpacing.minTouchTarget,
                    height: AppSpacing.minTouchTarget,
                    child: Center(
                      child: Icon(
                        LucideIcons.pencil,
                        size: 20.0,
                        color: AppColors.secondaryText,
                      ),
                    ),
                  ),
                ),
              ),
            Expanded(
              child: widget.isRecording
                  ? Text(
                      'Enregistrement vocal… ${_formatElapsed(widget.recordingElapsed)}',
                      style: AppTypography.body().copyWith(fontSize: 14.5),
                    )
                  : inlineEditable
                  ? TextField(
                      focusNode: _focusNode,
                      controller: widget.controller,
                      readOnly: widget.readOnly,
                      minLines: 1,
                      maxLines: 3,
                      maxLength: 4000,
                      enableSuggestions: false,
                      autocorrect: false,
                      enableIMEPersonalizedLearning: false,
                      autofillHints: null,
                      enableInteractiveSelection: false,
                      textInputAction: TextInputAction.send,
                      onSubmitted: (_) => _submitCurrentText(),
                      style: AppTypography.body(),
                      cursorColor: AppColors.linkBlue,
                      decoration: InputDecoration(
                        hintText: widget.hintText,
                        hintStyle: AppTypography.bodySecondary(),
                        counterText: '',
                        border: InputBorder.none,
                        enabledBorder: InputBorder.none,
                        focusedBorder: InputBorder.none,
                        filled: false,
                        isDense: true,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.xs,
                          vertical: AppSpacing.sm,
                        ),
                      ),
                    )
                  : Semantics(
                      button: true,
                      label: widget.hintText,
                      child: InkWell(
                        onTap: widget.onTextTap,
                        borderRadius: BorderRadius.circular(AppRadii.row),
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(
                            minHeight: AppSpacing.minTouchTarget,
                          ),
                          child: Align(
                            alignment: Alignment.centerLeft,
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.xs,
                              ),
                              child: Text(
                                widget.hintText,
                                style: AppTypography.bodySecondary(),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
            ),
            if (!widget.isRecording)
              Semantics(
                button: true,
                label: 'Situations en images',
                child: Tooltip(
                  message: 'Situations en images',
                  child: InkWell(
                    onTap: widget.onSituationsTap,
                    borderRadius: BorderRadius.circular(AppRadii.pill),
                    child: SizedBox(
                      width: AppSpacing.minTouchTarget,
                      height: AppSpacing.minTouchTarget,
                      child: Center(
                        child: Icon(
                          LucideIcons.layout_grid,
                          size: 20.0,
                          color: AppColors.secondaryText,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            const SizedBox(width: AppSpacing.xs),
            Semantics(
              button: true,
              label: widget.isRecording
                  ? 'Arrêter l\'enregistrement et envoyer'
                  : (_hasText && inlineEditable
                        ? widget.sendLabel
                        : widget.speakLabel),
              child: InkWell(
                onTap: widget.isRecording
                    ? widget.onStopRecording
                    : (_hasText && inlineEditable
                          ? _submitCurrentText
                          : widget.onMicTap),
                borderRadius: BorderRadius.circular(AppRadii.pill),
                child: Container(
                  width: AppSpacing.minTouchTarget,
                  height: AppSpacing.minTouchTarget,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: widget.isRecording ? AppColors.emergencyRed : null,
                    gradient: widget.isRecording
                        ? null
                        : RadialGradient(
                            center: Alignment(-0.2, -0.25),
                            radius: 0.95,
                            colors: <Color>[
                              AppColors.accentBlueIce,
                              AppColors.accentBlueLight,
                              AppColors.accentBlueSoft,
                            ],
                          ),
                    boxShadow: widget.isRecording
                        ? null
                        : <BoxShadow>[
                            BoxShadow(
                              color: AppColors.accentBlueSoft.withValues(
                                alpha: 0.30,
                              ),
                              blurRadius: 12.0,
                            ),
                          ],
                  ),
                  child: Center(
                    child: Icon(
                      widget.isRecording
                          ? LucideIcons.square
                          : (_hasText && inlineEditable
                                ? LucideIcons.arrow_up
                                : LucideIcons.mic),
                      size: widget.isRecording ? 18.0 : 22.0,
                      color: widget.isRecording
                          ? AppColors.onPrimaryAction
                          : AppColors.iconOnIvory,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final double viewportWidth = MediaQuery.sizeOf(context).width;
    final double radius = AppRadii.inputCard(viewportWidth);
    final bool inlineEditable =
        widget.controller != null && widget.onSend != null;
    if (widget.compactPill) {
      return _buildCompactPill(context, inlineEditable);
    }
    final bool showSituationsLabel =
        viewportWidth >= 340.0 &&
        MediaQuery.textScalerOf(context).scale(14.0) <= 18.0 &&
        !(widget.onKeyboardToggle != null && viewportWidth < 390.0);

    return GlassSurface(
      borderRadius: radius,
      borderColor: AppColors.borderInput8,
      forceOpaque: widget.forceOpaque,
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.md,
        AppSpacing.md,
        AppSpacing.md,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          if (widget.isRecording)
            Row(
              children: <Widget>[
                AnimatedBuilder(
                  animation: _recordingPulse,
                  builder: (BuildContext context, Widget? child) {
                    return Opacity(
                      opacity: 0.4 + (_recordingPulse.value * 0.6),
                      child: child,
                    );
                  },
                  child: Icon(
                    LucideIcons.mic,
                    size: 18.0,
                    color: AppColors.emergencyRed,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Text(
                    'Enregistrement vocal… ${_formatElapsed(widget.recordingElapsed)}',
                    style: AppTypography.body(),
                  ),
                ),
              ],
            )
          else if (inlineEditable)
            TextField(
              controller: widget.controller,
              readOnly: widget.readOnly,
              minLines: 1,
              maxLines: 4,
              maxLength: 4000,
              enableSuggestions: false,
              autocorrect: false,
              enableIMEPersonalizedLearning: false,
              autofillHints: null,
              enableInteractiveSelection: false,
              textInputAction: TextInputAction.send,
              onSubmitted: (_) => _submitCurrentText(),
              style: AppTypography.body(),
              cursorColor: AppColors.linkBlue,
              decoration: InputDecoration(
                hintText: widget.hintText,
                hintStyle: AppTypography.bodySecondary(),
                counterText: '',
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                filled: false,
                isDense: true,
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: AppSpacing.xs,
                  vertical: AppSpacing.sm,
                ),
              ),
            )
          else
            Semantics(
              button: true,
              label: widget.hintText,
              child: InkWell(
                onTap: widget.onTextTap,
                borderRadius: BorderRadius.circular(AppRadii.row),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(
                    minHeight: AppSpacing.minTouchTarget,
                  ),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.xs,
                        vertical: AppSpacing.xs,
                      ),
                      child: Text(
                        widget.hintText,
                        style: AppTypography.bodySecondary(),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: <Widget>[
              if (!widget.isRecording)
                Semantics(
                  button: true,
                  label: 'Situations en images',
                  child: InkWell(
                    onTap: widget.onSituationsTap,
                    borderRadius: BorderRadius.circular(AppRadii.pill),
                    child: showSituationsLabel
                        ? ConstrainedBox(
                            constraints: const BoxConstraints(
                              minWidth: AppSpacing.minTouchTarget,
                              minHeight: AppSpacing.minTouchTarget,
                            ),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.sm,
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: <Widget>[
                                  Icon(
                                    LucideIcons.layout_grid,
                                    size: 18.0,
                                    color: AppColors.secondaryText,
                                  ),
                                  const SizedBox(width: 6.0),
                                  Text(
                                    'Situations',
                                    style: AppTypography.bodySecondary(
                                      fontSize: 13.5,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          )
                        : SizedBox(
                            width: AppSpacing.minTouchTarget,
                            height: AppSpacing.minTouchTarget,
                            child: Center(
                              child: Icon(
                                LucideIcons.layout_grid,
                                size: 22.0,
                                color: AppColors.secondaryText,
                              ),
                            ),
                          ),
                  ),
                ),
              if (!widget.isRecording && widget.onKeyboardToggle != null)
                Semantics(
                  button: true,
                  label: 'Clavier intégré discret',
                  child: Tooltip(
                    message: 'Clavier intégré discret',
                    child: InkWell(
                      onTap: widget.onKeyboardToggle,
                      borderRadius: BorderRadius.circular(AppRadii.pill),
                      child: SizedBox(
                        width: AppSpacing.minTouchTarget,
                        height: AppSpacing.minTouchTarget,
                        child: Center(
                          child: Icon(
                            LucideIcons.keyboard,
                            size: 20.0,
                            color: widget.isKeyboardActive
                                ? AppColors.linkBlue
                                : AppColors.secondaryText,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Align(
                  alignment: Alignment.centerRight,
                  child: Semantics(
                    button: true,
                    label: widget.isRecording
                        ? 'Arrêter l\'enregistrement et envoyer'
                        : (_hasText && inlineEditable
                              ? widget.sendLabel
                              : widget.speakLabel),
                    child: InkWell(
                      onTap: widget.isRecording
                          ? widget.onStopRecording
                          : (_hasText && inlineEditable
                                ? _submitCurrentText
                                : widget.onMicTap),
                      borderRadius: BorderRadius.circular(AppRadii.pill),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: <Widget>[
                          if (!widget.isRecording)
                            Flexible(
                              child: Text(
                                _hasText && inlineEditable
                                    ? widget.sendLabel
                                    : widget.speakLabel,
                                textAlign: TextAlign.right,
                                style: TextStyle(
                                  fontFamily: AppTypography.sansFamily,
                                  fontSize: 14.0,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.ivoryText,
                                  height: 1.25,
                                ),
                              ),
                            ),
                          const SizedBox(width: AppSpacing.sm),
                          Container(
                            width: AppSpacing.minTouchTarget,
                            height: AppSpacing.minTouchTarget,
                            decoration: BoxDecoration(
                              color: widget.isRecording
                                  ? AppColors.emergencyRed
                                  : AppColors.ivoryText,
                              shape: BoxShape.circle,
                            ),
                            child: Center(
                              child: Icon(
                                widget.isRecording
                                    ? LucideIcons.square
                                    : (_hasText && inlineEditable
                                          ? LucideIcons.arrow_up
                                          : LucideIcons.mic),
                                size: widget.isRecording ? 18.0 : 22.0,
                                color: widget.isRecording
                                    ? AppColors.onPrimaryAction
                                    : AppColors.iconOnIvory,
                              ),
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
        ],
      ),
    );
  }
}
