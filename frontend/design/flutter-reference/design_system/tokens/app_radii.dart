/// Corner radii tokens aligned with Venice mobile adaptation.
abstract final class AppRadii {
  static const double pill = 999.0;
  static const double inputCardCompact = 28.0;
  static const double inputCardStandard = 32.0;
  static const double sheetTop = 20.0;
  static const double card = 16.0;
  static const double row = 10.0;

  static double inputCard(double viewportWidth) =>
      viewportWidth < 360.0 ? inputCardCompact : inputCardStandard;
}
