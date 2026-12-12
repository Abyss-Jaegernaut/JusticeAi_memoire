/// 4dp spacing grid, responsive screen margins, and minimum touch target.
abstract final class AppSpacing {
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 12.0;
  static const double lg = 16.0;
  static const double xl = 20.0;
  static const double xxl = 24.0;
  static const double xxxl = 32.0;
  static const double minTouchTarget = 48.0;

  static double horizontalMargin(double viewportWidth) =>
      viewportWidth < 375.0 ? 16.0 : 20.0;

  static double inputCardMargin(double viewportWidth) =>
      viewportWidth < 360.0 ? 8.0 : 12.0;
}
