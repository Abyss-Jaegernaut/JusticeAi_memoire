import 'package:flutter/material.dart';

import '../tokens/app_colors.dart';
import '../tokens/app_palette.dart';
import '../tokens/app_radii.dart';
import '../tokens/app_spacing.dart';
import '../tokens/app_typography.dart';

/// Material 3 themes for « Mon juriste » (Venice dark-water, calm youth)
/// and isolated stock-utility decoy themes (`Leurre`, `LeurreVide`, `LeurreCalc`).
abstract final class AppThemes {
  static const Size _minTouchSize = Size(
    AppSpacing.minTouchTarget,
    AppSpacing.minTouchTarget,
  );

  /// Night water theme (original Venice look).
  static ThemeData veniceDark() => forPalette(AppPalette.dark);

  /// Theme for the palette currently active in `AppColors`.
  static ThemeData current() => forPalette(AppColors.active);

  /// Day water theme (sunlit `day_water.mp4`).
  static ThemeData dayLight() => forPalette(AppPalette.light);

  /// Builds the app theme for [p]. Call `AppColors.activate(p)` first so the
  /// text theme and legacy tokens resolve to the same palette.
  static ThemeData forPalette(AppPalette p) {
    final ColorScheme scheme = ColorScheme(
      brightness: p.brightness,
      primary: p.primaryAction,
      onPrimary: p.onPrimaryAction,
      primaryContainer: p.advisoryBadgeBg,
      onPrimaryContainer: p.linkBlue,
      secondary: p.linkBlue,
      onSecondary: p.nightBg,
      secondaryContainer: p.panelBg,
      onSecondaryContainer: p.ivoryText,
      tertiary: p.verifiedBadgeBg,
      onTertiary: p.onPrimaryAction,
      error: p.emergencyRed,
      onError: p.onPrimaryAction,
      surface: p.panelBg,
      onSurface: p.ivoryText,
      onSurfaceVariant: p.secondaryText,
      outline: p.borderHairline6,
      outlineVariant: p.glassOpaqueBorder,
      shadow: p.nightBg,
      scrim: p.scrimDark60,
      surfaceContainerLowest: p.nightBg,
      surfaceContainerLow: p.panelBg,
      surfaceContainer: p.panelBg,
      surfaceContainerHigh: p.panelBg,
      surfaceContainerHighest: p.advisoryBadgeBg,
    );

    final ButtonStyle primaryButtonStyle = FilledButton.styleFrom(
      backgroundColor: p.primaryAction,
      foregroundColor: p.onPrimaryAction,
      minimumSize: _minTouchSize,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.xl,
        vertical: AppSpacing.md,
      ),
      textStyle: AppTypography.buttonLabel(),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadii.row),
      ),
    );

    final ButtonStyle outlinedStyle = OutlinedButton.styleFrom(
      foregroundColor: p.ivoryText,
      minimumSize: _minTouchSize,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.xl,
        vertical: AppSpacing.md,
      ),
      side: BorderSide(color: p.borderInput8),
      textStyle: AppTypography.buttonLabel(color: p.ivoryText),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadii.row),
      ),
    );

    return ThemeData(
      useMaterial3: true,
      brightness: p.brightness,
      colorScheme: scheme,
      scaffoldBackgroundColor: p.nightBg,
      fontFamily: AppTypography.sansFamily,
      textTheme: AppTypography.darkTextTheme(),
      dividerColor: p.borderHairline6,
      iconTheme: IconThemeData(color: p.ivoryText, size: 22.0),
      appBarTheme: AppBarTheme(
        backgroundColor: Colors.transparent,
        foregroundColor: p.ivoryText,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
      cardTheme: CardThemeData(
        color: p.elevatedSurface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadii.card),
          side: BorderSide(color: p.borderHairline6),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(style: primaryButtonStyle),
      elevatedButtonTheme: ElevatedButtonThemeData(style: primaryButtonStyle),
      outlinedButtonTheme: OutlinedButtonThemeData(style: outlinedStyle),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: p.linkBlue,
          minimumSize: _minTouchSize,
          textStyle: AppTypography.buttonLabel(color: p.linkBlue),
        ),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(
          minimumSize: _minTouchSize,
          foregroundColor: p.ivoryText,
        ),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: p.panelBg,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppRadii.sheetTop),
          ),
        ),
      ),
      extensions: <ThemeExtension<dynamic>>[p],
      drawerTheme: DrawerThemeData(
        backgroundColor: p.panelBg,
        surfaceTintColor: Colors.transparent,
      ),
    );
  }

  /// Softer nocturnal theme for Youth Space (`#16202C` base surface).
  static ThemeData youthCalm() {
    final ThemeData base = forPalette(AppColors.active);
    return base.copyWith(
      scaffoldBackgroundColor: AppColors.youthSurface,
      colorScheme: base.colorScheme.copyWith(
        surface: AppColors.youthSurface,
        surfaceContainerLowest: AppColors.youthSurface,
      ),
    );
  }

  /// Isolated plain Android Notes theme (zero Venice water/glass/serif/amber).
  static ThemeData decoyNotesLight() {
    final ColorScheme scheme = ColorScheme(
      brightness: Brightness.light,
      primary: AppColors.decoyNotesAccent,
      onPrimary: AppPalette.dark.onPrimaryAction,
      primaryContainer: AppColors.decoyNotesPrimaryContainer,
      onPrimaryContainer: AppColors.decoyNotesFg,
      secondary: AppColors.decoyNotesMuted,
      onSecondary: AppPalette.dark.onPrimaryAction,
      error: AppPalette.dark.emergencyRed,
      onError: AppPalette.dark.onPrimaryAction,
      surface: AppColors.decoyNotesCard,
      onSurface: AppColors.decoyNotesFg,
      onSurfaceVariant: AppColors.decoyNotesMuted,
      outline: AppColors.decoyNotesOutline,
      outlineVariant: AppColors.decoyNotesOutlineVariant,
      surfaceContainerLowest: AppColors.decoyNotesCard,
      surfaceContainerLow: AppColors.decoyNotesBg,
      surfaceContainer: AppColors.decoyNotesCard,
      surfaceContainerHigh: AppColors.decoyNotesSurfaceHigh,
      surfaceContainerHighest: AppColors.decoyNotesOutlineVariant,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.decoyNotesBg,
      fontFamily: AppTypography.sansFamily,
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.decoyNotesBg,
        foregroundColor: AppColors.decoyNotesFg,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
      cardTheme: CardThemeData(
        color: AppColors.decoyNotesCard,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadii.row),
          side: const BorderSide(color: AppColors.decoyNotesCardBorder),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.decoyNotesAccent,
          foregroundColor: AppPalette.dark.onPrimaryAction,
          minimumSize: _minTouchSize,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(minimumSize: _minTouchSize),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(minimumSize: _minTouchSize),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(minimumSize: _minTouchSize),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(minimumSize: _minTouchSize),
      ),
    );
  }

  /// Isolated plain dark Android Calculator theme (zero orange/glass/serif).
  static ThemeData decoyCalcDark() {
    final ColorScheme scheme = ColorScheme(
      brightness: Brightness.dark,
      primary: AppColors.decoyCalcEquals,
      onPrimary: AppPalette.dark.onPrimaryAction,
      primaryContainer: AppColors.decoyCalcKey,
      onPrimaryContainer: AppPalette.dark.onPrimaryAction,
      secondary: AppPalette.dark.secondaryText,
      onSecondary: AppColors.decoyCalcBg,
      error: AppPalette.dark.emergencyRed,
      onError: AppPalette.dark.onPrimaryAction,
      surface: AppColors.decoyCalcKey,
      onSurface: AppPalette.dark.onPrimaryAction,
      onSurfaceVariant: AppPalette.dark.secondaryText,
      outline: AppColors.decoyCalcOutline,
      surfaceContainerLowest: AppColors.decoyCalcBg,
      surfaceContainerLow: AppColors.decoyCalcBg,
      surfaceContainer: AppColors.decoyCalcKey,
      surfaceContainerHigh: AppColors.decoyCalcSurfaceHigh,
      surfaceContainerHighest: AppColors.decoyCalcSurfaceHighest,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.decoyCalcBg,
      fontFamily: AppTypography.sansFamily,
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.decoyCalcEquals,
          foregroundColor: AppPalette.dark.onPrimaryAction,
          minimumSize: _minTouchSize,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(minimumSize: _minTouchSize),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(minimumSize: _minTouchSize),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(minimumSize: _minTouchSize),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(minimumSize: _minTouchSize),
      ),
    );
  }
}
