import 'package:flutter/material.dart';

import 'app_colors.dart';

/// Bundled offline typography tokens for « Mon juriste ».
///
/// Uses `NotoSans` for UI and `NotoSerif` for hero headings, with verified
/// glyph support for Ivorian characters (`ɛ`, `ɔ`, `ŋ`, `Ɛ`, `Ɔ`, `Ŋ`) and
/// tone diacritics (`UX-01`).
abstract final class AppTypography {
  static const String sansFamily = 'NotoSans';
  static const String serifFamily = 'NotoSerif';

  static TextStyle heroSerif(BuildContext context) {
    final double width = MediaQuery.sizeOf(context).width;
    return TextStyle(
      fontFamily: serifFamily,
      fontSize: width < 360.0 ? 24.0 : 28.0,
      height: 1.25,
      fontWeight: FontWeight.w400,
      color: AppColors.ivoryText,
    );
  }

  static TextStyle pageTitle() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 22.0,
    height: 1.28,
    fontWeight: FontWeight.w600,
    color: AppColors.ivoryText,
  );

  static TextStyle questionTitle() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 22.0,
    height: 1.32,
    fontWeight: FontWeight.w600,
    color: AppColors.ivoryText,
  );

  static TextStyle sectionHeader() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 14.0,
    height: 1.35,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.2,
    color: AppColors.secondaryText,
  );

  static TextStyle body() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 16.0,
    height: 1.45,
    fontWeight: FontWeight.w400,
    color: AppColors.ivoryText,
  );

  static TextStyle bodyYouthSmall() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 18.0,
    height: 1.50,
    fontWeight: FontWeight.w400,
    color: AppColors.ivoryText,
  );

  static TextStyle bodySecondary({double fontSize = 16.0}) => TextStyle(
    fontFamily: sansFamily,
    fontSize: fontSize,
    height: 1.45,
    fontWeight: FontWeight.w400,
    color: AppColors.secondaryText,
  );

  static TextStyle buttonLabel({Color? color}) => TextStyle(
    fontFamily: sansFamily,
    fontSize: 15.0,
    height: 1.20,
    fontWeight: FontWeight.w600,
    color: color ?? AppColors.onPrimaryAction,
  );

  static TextStyle prototypeFooter() => TextStyle(
    fontFamily: sansFamily,
    fontSize: 11.5,
    height: 1.35,
    fontWeight: FontWeight.w400,
    color: AppColors.secondaryText,
  );

  static TextTheme darkTextTheme() => TextTheme(
    headlineLarge: pageTitle().copyWith(
      fontFamily: serifFamily,
      fontSize: 28.0,
    ),
    headlineMedium: pageTitle(),
    titleLarge: questionTitle(),
    titleMedium: TextStyle(
      fontFamily: sansFamily,
      fontSize: 18.0,
      height: 1.30,
      fontWeight: FontWeight.w600,
      color: AppColors.ivoryText,
    ),
    titleSmall: sectionHeader(),
    bodyLarge: body(),
    bodyMedium: body(),
    bodySmall: bodySecondary(fontSize: 14.0),
    labelLarge: buttonLabel(),
    labelMedium: TextStyle(
      fontFamily: sansFamily,
      fontSize: 14.0,
      height: 1.25,
      fontWeight: FontWeight.w500,
      color: AppColors.ivoryText,
    ),
    labelSmall: prototypeFooter(),
  );
}
