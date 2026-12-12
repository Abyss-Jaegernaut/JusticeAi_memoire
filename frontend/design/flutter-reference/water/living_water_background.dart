import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';
import 'package:video_player/video_player.dart';

import 'water_daylight.dart';
import 'water_fallback_policy.dart';
import 'water_still_layer.dart';
import 'water_tier.dart';

/// Signature for loading a [ui.FragmentProgram] from an asset key.
typedef FragmentProgramLoader =
    Future<ui.FragmentProgram> Function(String assetKey);

/// Signature for reporting water shader/video errors without throwing.
typedef WaterErrorCallback = void Function(Object error, StackTrace stackTrace);

/// Single reusable living-water background component for « Mon juriste ».
///
/// Asset priority (`ORIGINAL_REQUEST.md` §4.7):
/// 1. Bundled looping video `assets/video/water_loop.mp4` (`720x1280`, 24fps,
///    H.264, muted, zero audio track, `mixWithOthers: true`), with instant
///    frame-0 still image `assets/images/water_still.jpg` underneath.
/// 2. Automatic fallback to bundled GLSL `FragmentShader`
///    (`assets/shaders/living_water.frag`) or static [WaterStillLayer] if
///    video playback is unavailable (e.g. unit tests or decoder error) or when
///    any fallback trigger is active (`<= 2 GB RAM`, `< 15%` battery,
///    `reduceMotion`).
///
/// Safety & non-interference guarantees (`ORIGINAL_REQUEST.md` §4.7):
/// - Wrapped in [IgnorePointer] and [RepaintBoundary]: never intercepts touch
///   events, hardware Volume-Down x3 (`SEC-03`), or inactivity timers (`SEC-07`).
/// - Zero audio focus (`mixWithOthers: true`, volume `0.0`, video has no audio
///   track -> zero lockscreen/notification media controls).
/// - Pauses immediately on `inactive`, `paused`, `hidden`, or `detached`
///   lifecycle states.
/// - Disposes cleanly without delaying `< 1s` Quick Exit.
class LivingWaterBackground extends StatefulWidget {
  const LivingWaterBackground({
    super.key,
    required this.tier,
    this.isLowRam2Gb = false,
    this.isLowBattery15 = false,
    this.reduceMotionOverride,
    this.onWaterError,
    this.programLoader,
    this.useVideo = true,
    this.child,
  });

  /// Asset path of the bundled looping water video.
  static const String videoAssetPath = 'assets/video/water_loop.mp4';

  /// Asset path of the instant frame-0 still image extracted from the video.
  static const String stillImageAssetPath = 'assets/images/water_still.jpg';

  /// Day (light theme) looping video: sunlit wall over clear water, cropped
  /// to portrait from the Justice AI `Wall.mp4` (`540x960`, H.264, no audio).
  static const String dayVideoAssetPath = 'assets/video/day_water.mp4';

  /// Frame-0 still of [dayVideoAssetPath].
  static const String dayStillImageAssetPath = 'assets/images/day_still.jpg';

  /// Dawn (light theme, early morning): calm silver-blue sea.
  static const String dawnVideoAssetPath = 'assets/video/dawn_water.mp4';
  static const String dawnStillImageAssetPath = 'assets/images/dawn_still.jpg';

  /// Dusk (dark theme, evening): deep blue sea.
  static const String duskVideoAssetPath = 'assets/video/dusk_water.mp4';
  static const String duskStillImageAssetPath = 'assets/images/dusk_still.jpg';

  /// Day canvas colour (`#F4F1EA`).
  static const Color dayBgColor = Color(0xFFF4F1EA);

  /// Day Tier 1 cream veil (`45%` / `15%` / `15%` / `50%` `#F4F1EA`).
  static const List<Color> dayTier1VeilColors = [
    Color(0x73F4F1EA),
    Color(0x26F4F1EA),
    Color(0x26F4F1EA),
    Color(0x80F4F1EA),
  ];

  /// Day Tier 2 uniform veil (`55%` `#F4F1EA`): keeps the water visible behind
  /// crisp white glass bubbles.
  static const Color dayTier2VeilColor = Color(0x8CF4F1EA);

  /// Day youth veil (`82%` `#EEF2F4`).
  static const Color dayTier2YouthVeilColor = Color(0xD1EEF2F4);

  /// Asset path of the bundled GLSL fragment shader fallback.
  static const String shaderAssetPath = 'assets/shaders/living_water.frag';

  /// Seamless periodic loop duration in seconds (`8.6s`).
  static const double loopPeriodSeconds = 8.6;

  /// Solid nocturnal canvas color (`#0E1217`).
  static const Color nightBgColor = Color(0xFF0E1217);

  /// Youth calm surface tint (`#16202C`) at `82%` opacity (`0xD116202C`).
  static const Color tier2YouthVeilColor = Color(0xD116202C);

  /// Tier 2 uniform veil (`65%` `#0E1217`, `0xA60E1217`).
  static const Color tier2VeilColor = Color(0xA60E1217);

  /// Tier 1 multi-zone vertical `#0E1217` veil colors (`70%` / `55%` / `70%`).
  static const List<Color> tier1VeilColors = [
    Color(0xB30E1217),
    Color(0x8C0E1217),
    Color(0x8C0E1217),
    Color(0xB30E1217),
  ];

  /// Tier 1 multi-zone vertical veil stops (`0–20%`, `20–75%`, `75–100%`).
  static const List<double> tier1VeilStops = [0.0, 0.20, 0.75, 1.0];

  final WaterTier tier;
  final bool isLowRam2Gb;
  final bool isLowBattery15;

  /// When non-null, overrides `MediaQuery.maybeDisableAnimationsOf(context)`.
  final bool? reduceMotionOverride;

  /// Called once if loading or rendering the fragment shader fails.
  final WaterErrorCallback? onWaterError;

  /// Injectable shader loader (defaults to [ui.FragmentProgram.fromAsset]).
  /// When provided, bypasses video playback to test the shader pipeline directly.
  final FragmentProgramLoader? programLoader;

  /// Enables the bundled MP4 video background on Tier 1/2 (defaults to `true`).
  final bool useVideo;

  final Widget? child;

  @override
  State<LivingWaterBackground> createState() => _LivingWaterBackgroundState();
}

class _LivingWaterBackgroundState extends State<LivingWaterBackground>
    with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  final ValueNotifier<double> _timeNotifier = ValueNotifier<double>(0.0);

  VideoPlayerController? _videoController;
  bool _videoLoading = false;
  bool _videoReady = false;
  bool _videoFailed = false;

  Ticker? _ticker;
  ui.FragmentShader? _shader;
  bool _shaderLoading = false;
  bool _shaderLoadFailed = false;
  bool _errorReported = false;
  bool _reduceMotionFromMedia = false;
  double _baseElapsedSeconds = 0.0;
  AppLifecycleState _lifecycleState = AppLifecycleState.resumed;

  /// Moment of the day currently shown (dawn/day = light theme).
  WaterMoment _moment = WaterMoment.night;

  bool get _isDay => _moment.isDay;

  /// The GLSL shader only paints night water.
  bool get _isNight => _moment == WaterMoment.night;

  bool get _supportsMotion =>
      widget.tier == WaterTier.tier1 || widget.tier == WaterTier.tier2;

  bool get _wantsVideo =>
      widget.useVideo && widget.programLoader == null && !_videoFailed;

  String get _videoAsset => switch (_moment) {
    WaterMoment.dawn => LivingWaterBackground.dawnVideoAssetPath,
    WaterMoment.day => LivingWaterBackground.dayVideoAssetPath,
    WaterMoment.dusk => LivingWaterBackground.duskVideoAssetPath,
    WaterMoment.night => LivingWaterBackground.videoAssetPath,
  };

  String get _stillAsset => switch (_moment) {
    WaterMoment.dawn => LivingWaterBackground.dawnStillImageAssetPath,
    WaterMoment.day => LivingWaterBackground.dayStillImageAssetPath,
    WaterMoment.dusk => LivingWaterBackground.duskStillImageAssetPath,
    WaterMoment.night => LivingWaterBackground.stillImageAssetPath,
  };

  bool get _effectiveReduceMotion =>
      widget.reduceMotionOverride ?? _reduceMotionFromMedia;

  bool get _shouldUseStillFrame => WaterFallbackPolicy.shouldUseStillFrame(
    isLowRam2Gb: widget.isLowRam2Gb,
    isLowBattery15: widget.isLowBattery15,
    reduceMotion: _effectiveReduceMotion,
    shaderLoadFailed: _shaderLoadFailed,
  );

  bool get _isLifecycleResumed => _lifecycleState == AppLifecycleState.resumed;

  @override
  void initState() {
    super.initState();
    _lifecycleState =
        WidgetsBinding.instance.lifecycleState ?? AppLifecycleState.resumed;
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final disableAnimations =
        MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (_reduceMotionFromMedia != disableAnimations) {
      _reduceMotionFromMedia = disableAnimations;
    }
    final WaterMoment moment = WaterDaylight.momentOf(context);
    if (moment != _moment) {
      _moment = moment;
      _disposeVideo();
      _videoLoading = false;
      _videoFailed = false;
    }
    _syncMediaAndTicker();
  }

  @override
  void didUpdateWidget(covariant LivingWaterBackground oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.programLoader != widget.programLoader ||
        oldWidget.useVideo != widget.useVideo) {
      _disposeShader();
      _disposeVideo();
      _shaderLoading = false;
      _shaderLoadFailed = false;
      _videoLoading = false;
      _videoReady = false;
      _videoFailed = false;
      _errorReported = false;
    }
    _reduceMotionFromMedia =
        context
            .getInheritedWidgetOfExactType<MediaQuery>()
            ?.data
            .disableAnimations ??
        false;
    _syncMediaAndTicker();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _lifecycleState = state;
    _syncPlaybackState();
  }

  void _syncMediaAndTicker() {
    if (!_supportsMotion || _shouldUseStillFrame) {
      _stopTicker();
      _pauseVideo();
      return;
    }

    if (_wantsVideo) {
      if (_videoController == null && !_videoLoading) {
        _loadVideo();
      } else {
        _syncPlaybackState();
      }
      return;
    }

    // The shader paints night water only: by day, the still frame is the
    // fallback.
    if (!_isNight) {
      _stopTicker();
      return;
    }

    if (_shader == null && !_shaderLoading && !_shaderLoadFailed) {
      _loadShader();
    } else {
      _syncPlaybackState();
    }
  }

  Future<void> _loadVideo() async {
    _videoLoading = true;
    try {
      final String asset = _videoAsset;
      final VideoPlayerController controller = VideoPlayerController.asset(
        asset,
        videoPlayerOptions: VideoPlayerOptions(mixWithOthers: true),
      );
      await controller.initialize();
      if (!mounted || asset != _videoAsset) {
        await controller.dispose();
        return;
      }
      await controller.setVolume(0.0);
      await controller.setLooping(true);
      _videoController = controller;
      _videoReady = true;
      _videoLoading = false;
      if (mounted) {
        setState(() {});
      }
      try {
        await controller.play();
      } catch (playErr) {
        debugPrint('LivingWaterBackground video play deferred: $playErr');
      }
    } catch (e) {
      debugPrint('LivingWaterBackground video init failed: $e');
      _videoLoading = false;
      _videoFailed = true;
      _videoReady = false;
      _disposeVideo();
      if (mounted) {
        _syncMediaAndTicker();
      }
    }
  }

  Future<void> _loadShader() async {
    _shaderLoading = true;
    final loader = widget.programLoader ?? ui.FragmentProgram.fromAsset;
    try {
      final program = await loader(LivingWaterBackground.shaderAssetPath);
      if (!mounted) return;
      _disposeShader();
      _shader = program.fragmentShader();
      _shaderLoading = false;
      setState(() {});
      _syncPlaybackState();
    } catch (error, stackTrace) {
      _shaderLoading = false;
      _shaderLoadFailed = true;
      _reportErrorOnce(error, stackTrace);
      _stopTicker();
      if (mounted) {
        setState(() {});
      }
    }
  }

  void _handleShaderPaintError(Object error, StackTrace stackTrace) {
    if (_shaderLoadFailed) return;
    _shaderLoadFailed = true;
    _reportErrorOnce(error, stackTrace);
    scheduleMicrotask(() {
      if (!mounted) return;
      _stopTicker();
      _disposeShader();
      setState(() {});
    });
  }

  void _reportErrorOnce(Object error, StackTrace stackTrace) {
    if (_errorReported) return;
    _errorReported = true;
    widget.onWaterError?.call(error, stackTrace);
  }

  void _syncPlaybackState() {
    final bool shouldAnimate =
        _supportsMotion && !_shouldUseStillFrame && _isLifecycleResumed;

    if (_videoReady && _videoController != null) {
      if (shouldAnimate) {
        if (!_videoController!.value.isPlaying) {
          unawaited(_videoController!.play().catchError((Object _) {}));
        }
      } else {
        _pauseVideo();
      }
      _stopTicker();
      return;
    }

    if (shouldAnimate && _shader != null) {
      _startTicker();
    } else {
      _stopTicker();
    }
  }

  void _pauseVideo() {
    final VideoPlayerController? controller = _videoController;
    if (controller != null && controller.value.isInitialized) {
      if (controller.value.isPlaying) {
        unawaited(controller.pause());
      }
    }
  }

  void _disposeVideo() {
    final VideoPlayerController? controller = _videoController;
    _videoController = null;
    _videoReady = false;
    if (controller != null) {
      unawaited(controller.dispose());
    }
  }

  void _startTicker() {
    _ticker ??= createTicker(_onTick);
    if (!_ticker!.isActive) {
      _ticker!.start();
    }
  }

  void _stopTicker() {
    final ticker = _ticker;
    if (ticker != null && ticker.isActive) {
      _baseElapsedSeconds = _timeNotifier.value;
      ticker.stop(canceled: true);
    }
  }

  void _onTick(Duration elapsed) {
    final seconds =
        (_baseElapsedSeconds +
            elapsed.inMicroseconds / Duration.microsecondsPerSecond) %
        LivingWaterBackground.loopPeriodSeconds;
    _timeNotifier.value = seconds;
  }

  void _disposeShader() {
    _shader?.dispose();
    _shader = null;
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _ticker?.stop(canceled: true);
    _ticker?.dispose();
    _ticker = null;
    _disposeVideo();
    _disposeShader();
    _timeNotifier.dispose();
    super.dispose();
  }

  /// Lighter Tier 1 veil calibrated for `water_loop.mp4` so ripples stay
  /// clearly visible while preserving strong text readability.
  static const List<Color> tier1VideoVeilColors = [
    Color(0x800E1217),
    Color(0x4D0E1217),
    Color(0x4D0E1217),
    Color(0x8C0E1217),
  ];

  Widget _buildVeil({bool isVideo = false}) {
    switch (widget.tier) {
      case WaterTier.tier1 when _isDay:
        return const DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: LivingWaterBackground.tier1VeilStops,
              colors: LivingWaterBackground.dayTier1VeilColors,
            ),
          ),
          child: SizedBox.expand(),
        );
      case WaterTier.tier2 when _isDay:
        return const ColoredBox(
          color: LivingWaterBackground.dayTier2VeilColor,
          child: SizedBox.expand(),
        );
      case WaterTier.tier2Youth when _isDay:
        return const ColoredBox(
          color: LivingWaterBackground.dayTier2YouthVeilColor,
          child: SizedBox.expand(),
        );
      case WaterTier.tier1:
        return DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: LivingWaterBackground.tier1VeilStops,
              colors: isVideo
                  ? tier1VideoVeilColors
                  : LivingWaterBackground.tier1VeilColors,
            ),
          ),
          child: const SizedBox.expand(),
        );
      case WaterTier.tier2:
        return const ColoredBox(
          color: LivingWaterBackground.tier2VeilColor,
          child: SizedBox.expand(),
        );
      case WaterTier.tier2Youth:
        return const ColoredBox(
          color: LivingWaterBackground.tier2YouthVeilColor,
          child: SizedBox.expand(),
        );
      case WaterTier.tier0:
      case WaterTier.tier3:
        return const SizedBox.shrink();
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.tier == WaterTier.tier0) {
      return widget.child ?? const SizedBox.shrink();
    }

    if (widget.tier == WaterTier.tier3) {
      return ColoredBox(
        color: _isDay
            ? LivingWaterBackground.dayBgColor
            : LivingWaterBackground.nightBgColor,
        child: widget.child,
      );
    }

    final bool showVideo =
        _supportsMotion &&
        !_shouldUseStillFrame &&
        _videoReady &&
        _videoController != null &&
        _videoController!.value.isInitialized;
    final bool showShader =
        !showVideo &&
        _isNight &&
        _supportsMotion &&
        !_shouldUseStillFrame &&
        _shader != null;
    final double intensity = widget.tier == WaterTier.tier2 ? 0.78 : 1.0;

    return Stack(
      fit: StackFit.expand,
      children: [
        IgnorePointer(
          child: RepaintBoundary(
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (_isDay)
                  const ColoredBox(color: LivingWaterBackground.dayBgColor)
                else
                  const WaterStillLayer(),
                if (!_isNight ||
                    (widget.useVideo && widget.programLoader == null))
                  Image.asset(
                    _stillAsset,
                    fit: BoxFit.cover,
                    errorBuilder: (_, _, _) => const SizedBox.shrink(),
                  ),
                if (showVideo)
                  SizedBox.expand(
                    child: FittedBox(
                      fit: BoxFit.cover,
                      clipBehavior: Clip.hardEdge,
                      child: SizedBox(
                        width: _videoController!.value.size.width > 0
                            ? _videoController!.value.size.width
                            : 720.0,
                        height: _videoController!.value.size.height > 0
                            ? _videoController!.value.size.height
                            : 1280.0,
                        child: VideoPlayer(_videoController!),
                      ),
                    ),
                  ),
                if (showShader)
                  CustomPaint(
                    painter: _LivingWaterShaderPainter(
                      shader: _shader!,
                      timeNotifier: _timeNotifier,
                      intensity: intensity,
                      onPaintError: _handleShaderPaintError,
                    ),
                    isComplex: true,
                    willChange: true,
                    child: const SizedBox.expand(),
                  ),
                _buildVeil(
                  isVideo:
                      _isDay ||
                      showVideo ||
                      (widget.useVideo && widget.programLoader == null),
                ),
              ],
            ),
          ),
        ),
        if (widget.child != null) widget.child!,
      ],
    );
  }
}

class _LivingWaterShaderPainter extends CustomPainter {
  _LivingWaterShaderPainter({
    required this.shader,
    required this.timeNotifier,
    required this.intensity,
    required this.onPaintError,
  }) : super(repaint: timeNotifier);

  final ui.FragmentShader shader;
  final ValueNotifier<double> timeNotifier;
  final double intensity;
  final WaterErrorCallback onPaintError;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    try {
      shader
        ..setFloat(0, size.width)
        ..setFloat(1, size.height)
        ..setFloat(2, timeNotifier.value)
        ..setFloat(3, intensity);
      final paint = Paint()..shader = shader;
      canvas.drawRect(Offset.zero & size, paint);
    } catch (error, stackTrace) {
      onPaintError(error, stackTrace);
    }
  }

  @override
  bool shouldRepaint(covariant _LivingWaterShaderPainter oldDelegate) {
    return oldDelegate.shader != shader ||
        oldDelegate.timeNotifier != timeNotifier ||
        oldDelegate.intensity != intensity;
  }
}
