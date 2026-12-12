import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_lucide/flutter_lucide.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

class LegalOptionData {
  const LegalOptionData({
    required this.id,
    required this.title,
    required this.description,
    required this.icon,
  });

  final String id;
  final String title;
  final String description;
  final IconData icon;
}

/// Strictly equal presentation of the 5 legal/non-legal options (`OPT-01..04`).
///
/// Enforces:
/// - Exactly 5 options in fixed order.
/// - One shared `_EqualOptionCard` widget (`#181E24`, `1dp white 6%` border,
///   `16dp` radius, identical padding, identical typography, strictly equal
///   rendered height across all 5 cards).
/// - Zero "recommandé" badge, zero default pre-selection, zero color emphasis.
class EqualFiveOptionsGroup extends StatelessWidget {
  const EqualFiveOptionsGroup({
    super.key,
    required this.options,
    required this.onSelect,
  }) : assert(
         options.length == 5,
         'EqualFiveOptionsGroup requires exactly 5 options (OPT-01).',
       );

  final List<LegalOptionData> options;
  final void Function(LegalOptionData option) onSelect;

  static const double _minCardHeight = 88.0;

  @override
  Widget build(BuildContext context) {
    return _EqualHeightVerticalColumn(
      spacing: AppSpacing.md,
      minItemHeight: _minCardHeight,
      children: <Widget>[
        for (final LegalOptionData option in options)
          _EqualOptionCard(option: option, onTap: () => onSelect(option)),
      ],
    );
  }
}

/// Lays out all children vertically with identical width and strictly identical
/// height equal to `max(minItemHeight, max_i intrinsicHeight_i)`, separated by
/// [spacing].
class _EqualHeightVerticalColumn extends MultiChildRenderObjectWidget {
  const _EqualHeightVerticalColumn({
    required this.spacing,
    required this.minItemHeight,
    required super.children,
  });

  final double spacing;
  final double minItemHeight;

  @override
  RenderObject createRenderObject(BuildContext context) {
    return _RenderEqualHeightVerticalColumn(spacing, minItemHeight);
  }

  @override
  void updateRenderObject(
    BuildContext context,
    _RenderEqualHeightVerticalColumn renderObject,
  ) {
    renderObject
      ..spacing = spacing
      ..minItemHeight = minItemHeight;
  }
}

class _EqualHeightColumnParentData extends ContainerBoxParentData<RenderBox> {}

class _RenderEqualHeightVerticalColumn extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, _EqualHeightColumnParentData>,
        RenderBoxContainerDefaultsMixin<
          RenderBox,
          _EqualHeightColumnParentData
        > {
  _RenderEqualHeightVerticalColumn(this._spacing, this._minItemHeight);

  double _spacing;
  double get spacing => _spacing;
  set spacing(double value) {
    if (_spacing == value) return;
    _spacing = value;
    markNeedsLayout();
  }

  double _minItemHeight;
  double get minItemHeight => _minItemHeight;
  set minItemHeight(double value) {
    if (_minItemHeight == value) return;
    _minItemHeight = value;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! _EqualHeightColumnParentData) {
      child.parentData = _EqualHeightColumnParentData();
    }
  }

  double _computeMaxChildWidth(double height) {
    double maxWidth = 0.0;
    RenderBox? child = firstChild;
    while (child != null) {
      maxWidth = math.max(maxWidth, child.getMaxIntrinsicWidth(height));
      child = childAfter(child);
    }
    return maxWidth;
  }

  double _computeUniformItemHeight(double width) {
    double maxHeight = _minItemHeight;
    RenderBox? child = firstChild;
    while (child != null) {
      maxHeight = math.max(maxHeight, child.getMaxIntrinsicHeight(width));
      if (width.isFinite) {
        final double dryHeight = child
            .getDryLayout(BoxConstraints(minWidth: width, maxWidth: width))
            .height;
        maxHeight = math.max(maxHeight, dryHeight);
      }
      child = childAfter(child);
    }
    return maxHeight;
  }

  @override
  double computeMinIntrinsicWidth(double height) {
    double maxWidth = 0.0;
    RenderBox? child = firstChild;
    while (child != null) {
      maxWidth = math.max(maxWidth, child.getMinIntrinsicWidth(height));
      child = childAfter(child);
    }
    return maxWidth;
  }

  @override
  double computeMaxIntrinsicWidth(double height) =>
      _computeMaxChildWidth(height);

  @override
  double computeMinIntrinsicHeight(double width) {
    if (childCount == 0) return 0.0;
    final double itemHeight = _computeUniformItemHeight(width);
    return itemHeight * childCount + _spacing * (childCount - 1);
  }

  @override
  double computeMaxIntrinsicHeight(double width) =>
      computeMinIntrinsicHeight(width);

  @override
  double? computeDistanceToActualBaseline(TextBaseline baseline) {
    return defaultComputeDistanceToFirstActualBaseline(baseline);
  }

  @override
  Size computeDryLayout(BoxConstraints constraints) {
    final double targetWidth = constraints.hasBoundedWidth
        ? constraints.maxWidth
        : _computeMaxChildWidth(double.infinity);
    final double constrainedWidth = constraints.constrainWidth(targetWidth);
    if (childCount == 0) {
      return constraints.constrain(Size(constrainedWidth, 0.0));
    }
    final double itemHeight = _computeUniformItemHeight(constrainedWidth);
    final double totalHeight =
        itemHeight * childCount + _spacing * (childCount - 1);
    return constraints.constrain(Size(constrainedWidth, totalHeight));
  }

  @override
  void performLayout() {
    final double targetWidth = constraints.hasBoundedWidth
        ? constraints.maxWidth
        : _computeMaxChildWidth(double.infinity);
    final double constrainedWidth = constraints.constrainWidth(targetWidth);

    if (childCount == 0) {
      size = constraints.constrain(Size(constrainedWidth, 0.0));
      return;
    }

    final double itemHeight = _computeUniformItemHeight(constrainedWidth);
    final BoxConstraints childConstraints = BoxConstraints.tightFor(
      width: constrainedWidth,
      height: itemHeight,
    );

    double y = 0.0;
    int index = 0;
    RenderBox? child = firstChild;
    while (child != null) {
      child.layout(childConstraints, parentUsesSize: true);
      final _EqualHeightColumnParentData childParentData =
          child.parentData! as _EqualHeightColumnParentData;
      childParentData.offset = Offset(0.0, y);
      y += itemHeight;
      if (index < childCount - 1) {
        y += _spacing;
      }
      index++;
      child = childAfter(child);
    }

    size = constraints.constrain(Size(constrainedWidth, y));
  }

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) {
    return defaultHitTestChildren(result, position: position);
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    defaultPaint(context, offset);
  }
}

class _EqualOptionCard extends StatelessWidget {
  const _EqualOptionCard({required this.option, required this.onTap});

  final LegalOptionData option;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: '${option.title}. ${option.description}',
      child: Material(
        color: AppColors.elevatedSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadii.card),
          side: BorderSide(color: AppColors.borderHairline6, width: 1.0),
        ),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(AppRadii.card),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 88.0),
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: <Widget>[
                  Icon(option.icon, size: 22.0, color: AppColors.linkBlue),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        Text(
                          option.title,
                          style: TextStyle(
                            fontFamily: AppTypography.sansFamily,
                            fontSize: 16.0,
                            fontWeight: FontWeight.w600,
                            color: AppColors.ivoryText,
                            height: 1.3,
                          ),
                        ),
                        const SizedBox(height: 4.0),
                        Text(
                          option.description,
                          style: AppTypography.bodySecondary(fontSize: 14.5),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Icon(
                    LucideIcons.chevron_right,
                    size: 20.0,
                    color: AppColors.secondaryText,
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
