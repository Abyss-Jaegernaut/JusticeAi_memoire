import 'package:flutter/material.dart';

import 'app_top_bar.dart';
import 'prototype_footer.dart';

/// Shared Venice-adapted screen shell combining optional background layer
/// (e.g. `LivingWaterBackground`), persistent `AppTopBar`, scrollable/flex body,
/// optional docked bottom bar, optional side drawer, and optional `PrototypeFooter`.
class AppShellScaffold extends StatelessWidget {
  const AppShellScaffold({
    super.key,
    this.background,
    this.topBar,
    required this.body,
    this.bottomBar,
    this.bottomNav,
    this.drawer,
    this.showPrototypeFooter = false,
    this.backgroundColor,
    this.scaffoldKey,
  });

  final Widget? background;
  final AppTopBar? topBar;
  final Widget body;
  final Widget? bottomBar;
  final Widget? bottomNav;
  final Widget? drawer;
  final bool showPrototypeFooter;
  final Color? backgroundColor;
  final Key? scaffoldKey;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      key: scaffoldKey,
      backgroundColor:
          backgroundColor ?? Theme.of(context).scaffoldBackgroundColor,
      drawer: drawer,
      body: Stack(
        fit: StackFit.expand,
        children: <Widget>[
          if (background != null) Positioned.fill(child: background!),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              ?topBar,
              Expanded(child: body),
              if (bottomBar != null || bottomNav != null || showPrototypeFooter)
                SafeArea(
                  top: false,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: <Widget>[
                      ?bottomBar,
                      ?bottomNav,
                      if (showPrototypeFooter) const PrototypeFooter(),
                    ],
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
