import 'package:flutter/widgets.dart';

/// Moment of the day shown by [LivingWaterBackground]. [dawn] and [day] go
/// with the light theme, [dusk] and [night] with the dark theme.
enum WaterMoment {
  dawn,
  day,
  dusk,
  night;

  bool get isDay => this == dawn || this == day;
}

/// Tells [LivingWaterBackground] which water to show. Without an ancestor,
/// night water is used.
class WaterDaylight extends InheritedWidget {
  const WaterDaylight({super.key, required this.moment, required super.child});

  final WaterMoment moment;

  bool get isDay => moment.isDay;

  static WaterMoment momentOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<WaterDaylight>()?.moment ??
      WaterMoment.night;

  static bool isDayOf(BuildContext context) => momentOf(context).isDay;

  @override
  bool updateShouldNotify(WaterDaylight oldWidget) =>
      moment != oldWidget.moment;
}
