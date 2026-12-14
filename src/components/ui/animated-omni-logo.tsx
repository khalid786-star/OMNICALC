import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import {
  LOGO_SEQUENCE_TIMING,
  LOGO_SPARK_PARTICLES,
  ORIGINAL_BOLT_INNER_HIGHLIGHT,
  ORIGINAL_BOLT_POLYGON,
} from '@/constants/logo-animation';

interface AnimatedOmniLogoProps {
  size?: number;
  borderRadius?: number;
  animate?: boolean;
  playKey?: number;
}

/**
 * Renders the exact original OMNICALC logo (`assets/images/omnicalc-icon.png`)
 * with non-destructive Reanimated + SVG electric layers:
 * 1. Cinematic emergence with electric-blue ambient glow
 * 2. Diagonal metallic-white & electric-blue light sweep across the complete logo
 * 3. Circulating electric arcs inside the O ring
 * 4. Glowing electric sparks & bursts around the lightning symbol
 * 5. Dynamic kinetic movement of the lightning symbol within the O
 * 6. Smooth return to exact original coordinates + final electric pulse & subtle glow
 */
export function AnimatedOmniLogo({
  size = 156,
  borderRadius = 32,
  animate = true,
  playKey = 0,
}: AnimatedOmniLogoProps) {
  const logoOpacity = useSharedValue(animate ? 0 : 1);
  const logoScale = useSharedValue(animate ? 0.9 : 1);

  const ambientGlowOpacity = useSharedValue(animate ? 0 : 0.35);
  const ambientGlowScale = useSharedValue(animate ? 0.8 : 1);

  const sweepTranslateX = useSharedValue(-size * 1.35);
  const sweepOpacity = useSharedValue(0);

  const ringArcOpacity = useSharedValue(0);
  const ringRotationDeg = useSharedValue(0);
  const ringCounterRotationDeg = useSharedValue(180);

  const sparksOpacity = useSharedValue(0);
  const sparksScale = useSharedValue(0.92);

  const boltCoverOpacity = useSharedValue(0);
  const boltOpacity = useSharedValue(0);
  const boltTranslateX = useSharedValue(0);
  const boltTranslateY = useSharedValue(0);
  const boltRotateDeg = useSharedValue(0);
  const boltScale = useSharedValue(1);

  const ghostBoltOpacity = useSharedValue(0);
  const ghostTranslateX = useSharedValue(0);
  const ghostTranslateY = useSharedValue(0);
  const ghostRotateDeg = useSharedValue(0);

  const pulseScale = useSharedValue(0.75);
  const pulseOpacity = useSharedValue(0);

  useEffect(() => {
    const T = LOGO_SEQUENCE_TIMING;

    const resetStatic = () => {
      logoOpacity.value = 1;
      logoScale.value = 1;
      ambientGlowOpacity.value = 0.28;
      ambientGlowScale.value = 1;
      sweepTranslateX.value = -size * 1.35;
      sweepOpacity.value = 0;
      ringArcOpacity.value = 0;
      ringRotationDeg.value = 0;
      ringCounterRotationDeg.value = 180;
      sparksOpacity.value = 0;
      sparksScale.value = 1;
      boltCoverOpacity.value = 0;
      boltOpacity.value = 0;
      boltTranslateX.value = 0;
      boltTranslateY.value = 0;
      boltRotateDeg.value = 0;
      boltScale.value = 1;
      ghostBoltOpacity.value = 0;
      ghostTranslateX.value = 0;
      ghostTranslateY.value = 0;
      ghostRotateDeg.value = 0;
      pulseScale.value = 1;
      pulseOpacity.value = 0;
    };

    if (!animate) {
      resetStatic();
      return;
    }

    // Cancel any prior animations before starting sequence
    cancelAnimation(logoOpacity);
    cancelAnimation(logoScale);
    cancelAnimation(ambientGlowOpacity);
    cancelAnimation(ambientGlowScale);
    cancelAnimation(sweepTranslateX);
    cancelAnimation(sweepOpacity);
    cancelAnimation(ringArcOpacity);
    cancelAnimation(ringRotationDeg);
    cancelAnimation(ringCounterRotationDeg);
    cancelAnimation(sparksOpacity);
    cancelAnimation(sparksScale);
    cancelAnimation(boltCoverOpacity);
    cancelAnimation(boltOpacity);
    cancelAnimation(boltTranslateX);
    cancelAnimation(boltTranslateY);
    cancelAnimation(boltRotateDeg);
    cancelAnimation(boltScale);
    cancelAnimation(ghostBoltOpacity);
    cancelAnimation(ghostTranslateX);
    cancelAnimation(ghostTranslateY);
    cancelAnimation(ghostRotateDeg);
    cancelAnimation(pulseScale);
    cancelAnimation(pulseOpacity);

    // Reset initial states
    logoOpacity.value = 0;
    logoScale.value = 0.9;
    ambientGlowOpacity.value = 0;
    ambientGlowScale.value = 0.82;
    sweepTranslateX.value = -size * 1.35;
    sweepOpacity.value = 0;
    ringArcOpacity.value = 0;
    ringRotationDeg.value = 0;
    ringCounterRotationDeg.value = 180;
    sparksOpacity.value = 0;
    sparksScale.value = 0.9;
    boltCoverOpacity.value = 0;
    boltOpacity.value = 0;
    boltTranslateX.value = 0;
    boltTranslateY.value = 0;
    boltRotateDeg.value = 0;
    boltScale.value = 1;
    ghostBoltOpacity.value = 0;
    ghostTranslateX.value = 0;
    ghostTranslateY.value = 0;
    ghostRotateDeg.value = 0;
    pulseScale.value = 0.72;
    pulseOpacity.value = 0;

    // 1. Cinematic Introduction: ambient electric-blue glow & smooth reveal
    ambientGlowOpacity.value = withSequence(
      withTiming(0.75, { duration: T.introDurationMs, easing: Easing.out(Easing.cubic) }),
      withDelay(
        T.finalPulseStartMs - T.introDurationMs,
        withTiming(0.95, { duration: 140, easing: Easing.out(Easing.cubic) })
      ),
      withTiming(0.45, {
        duration: Math.max(60, T.finalPulseDurationMs - 140),
        easing: Easing.out(Easing.quad),
      })
    );
    ambientGlowScale.value = withSequence(
      withTiming(1.06, { duration: T.introDurationMs, easing: Easing.out(Easing.cubic) }),
      withDelay(
        T.finalPulseStartMs - T.introDurationMs,
        withTiming(1.16, { duration: 240, easing: Easing.out(Easing.cubic) })
      ),
      withTiming(1.0, { duration: 340, easing: Easing.out(Easing.cubic) })
    );

    logoOpacity.value = withTiming(1, {
      duration: T.introDurationMs,
      easing: Easing.out(Easing.cubic),
    });
    logoScale.value = withSequence(
      withTiming(1.0, { duration: T.introDurationMs, easing: Easing.out(Easing.cubic) }),
      withDelay(
        T.finalPulseStartMs - T.introDurationMs,
        withTiming(1.025, { duration: 200, easing: Easing.out(Easing.quad) })
      ),
      withTiming(1.0, { duration: 320, easing: Easing.inOut(Easing.cubic) })
    );

    // 2. Premium Metallic-White & Electric-Blue Light Sweep across complete logo
    sweepOpacity.value = withDelay(
      T.lightSweepStartMs,
      withSequence(
        withTiming(0.95, { duration: 120 }),
        withTiming(0.95, { duration: T.lightSweepDurationMs - 260 }),
        withTiming(0, { duration: 140 })
      )
    );
    sweepTranslateX.value = withDelay(
      T.lightSweepStartMs,
      withTiming(size * 1.45, {
        duration: T.lightSweepDurationMs,
        easing: Easing.inOut(Easing.cubic),
      })
    );

    // 3. Electric Energy Circulating Inside the O Letter
    ringArcOpacity.value = withDelay(
      T.oCirculationStartMs,
      withSequence(
        withTiming(0.95, { duration: 220, easing: Easing.out(Easing.quad) }),
        withDelay(
          T.oCirculationDurationMs - 480,
          withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) })
        )
      )
    );
    ringRotationDeg.value = withDelay(
      T.oCirculationStartMs,
      withTiming(720, { duration: T.oCirculationDurationMs, easing: Easing.linear })
    );
    ringCounterRotationDeg.value = withDelay(
      T.oCirculationStartMs,
      withTiming(-360, { duration: T.oCirculationDurationMs, easing: Easing.linear })
    );

    // 4. Original Lightning Symbol Glowing with Electric Sparks
    sparksOpacity.value = withDelay(
      T.lightningSparksStartMs,
      withSequence(
        withTiming(1, { duration: 150 }),
        withRepeat(
          withSequence(
            withTiming(0.45, { duration: 95 }),
            withTiming(1, { duration: 95 })
          ),
          4,
          true
        ),
        withTiming(0, { duration: 240, easing: Easing.out(Easing.cubic) })
      )
    );
    sparksScale.value = withDelay(
      T.lightningSparksStartMs,
      withSequence(
        withTiming(1.08, { duration: 280, easing: Easing.out(Easing.cubic) }),
        withTiming(0.96, { duration: 300 }),
        withTiming(1.06, { duration: 280 }),
        withTiming(1.0, { duration: 290 })
      )
    );

    // 5 & 6. Dynamic Lightning Movement inside O -> Smooth Return to Exact Original Position
    const moveUnit = T.lightningMoveDurationMs / 3;
    const shiftPx = size * 0.036;

    boltCoverOpacity.value = withDelay(
      T.lightningMoveStartMs,
      withSequence(
        withTiming(0.92, { duration: 110, easing: Easing.out(Easing.quad) }),
        withDelay(T.lightningMoveDurationMs - 110, withTiming(0.92, { duration: 60 })),
        withTiming(0, { duration: T.lightningReturnDurationMs - 60, easing: Easing.inOut(Easing.cubic) })
      )
    );

    boltOpacity.value = withDelay(
      T.lightningSparksStartMs,
      withSequence(
        withTiming(1, { duration: 160 }),
        withDelay(
          T.lightningMoveStartMs - T.lightningSparksStartMs + T.lightningMoveDurationMs + 120,
          withTiming(0, { duration: T.lightningReturnDurationMs - 120, easing: Easing.inOut(Easing.cubic) })
        )
      )
    );

    boltTranslateX.value = withDelay(
      T.lightningMoveStartMs,
      withSequence(
        withTiming(-shiftPx, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(shiftPx * 1.05, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(-shiftPx * 0.45, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );

    boltTranslateY.value = withDelay(
      T.lightningMoveStartMs,
      withSequence(
        withTiming(-shiftPx * 1.15, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(shiftPx * 0.65, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(-shiftPx * 0.55, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );

    boltRotateDeg.value = withDelay(
      T.lightningMoveStartMs,
      withSequence(
        withTiming(-7, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(6, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(-3, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );

    boltScale.value = withDelay(
      T.lightningMoveStartMs,
      withSequence(
        withTiming(1.07, { duration: moveUnit, easing: Easing.out(Easing.quad) }),
        withTiming(0.97, { duration: moveUnit, easing: Easing.inOut(Easing.quad) }),
        withTiming(1.04, { duration: moveUnit, easing: Easing.inOut(Easing.quad) }),
        withTiming(1.0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );

    // Electric Ghost Trail trailing behind dynamic bolt movement
    ghostBoltOpacity.value = withDelay(
      T.lightningMoveStartMs + 60,
      withSequence(
        withTiming(0.58, { duration: 140 }),
        withDelay(T.lightningMoveDurationMs - 140, withTiming(0.45, { duration: 80 })),
        withTiming(0, { duration: 240 })
      )
    );
    ghostTranslateX.value = withDelay(
      T.lightningMoveStartMs + 75,
      withSequence(
        withTiming(-shiftPx, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(shiftPx * 1.05, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );
    ghostTranslateY.value = withDelay(
      T.lightningMoveStartMs + 75,
      withSequence(
        withTiming(-shiftPx * 1.15, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(shiftPx * 0.65, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );
    ghostRotateDeg.value = withDelay(
      T.lightningMoveStartMs + 75,
      withSequence(
        withTiming(-7, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(6, { duration: moveUnit, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: T.lightningReturnDurationMs, easing: Easing.out(Easing.cubic) })
      )
    );

    // 7. Final Electric Pulse & Clean Settle
    pulseOpacity.value = withDelay(
      T.finalPulseStartMs,
      withSequence(
        withTiming(0.9, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: T.finalPulseDurationMs - 90, easing: Easing.out(Easing.cubic) })
      )
    );
    pulseScale.value = withDelay(
      T.finalPulseStartMs,
      withTiming(1.38, { duration: T.finalPulseDurationMs, easing: Easing.out(Easing.cubic) })
    );
  }, [
    animate,
    playKey,
    size,
    logoOpacity,
    logoScale,
    ambientGlowOpacity,
    ambientGlowScale,
    sweepTranslateX,
    sweepOpacity,
    ringArcOpacity,
    ringRotationDeg,
    ringCounterRotationDeg,
    sparksOpacity,
    sparksScale,
    boltCoverOpacity,
    boltOpacity,
    boltTranslateX,
    boltTranslateY,
    boltRotateDeg,
    boltScale,
    ghostBoltOpacity,
    ghostTranslateX,
    ghostTranslateY,
    ghostRotateDeg,
    pulseScale,
    pulseOpacity,
  ]);

  const ambientGlowStyle = useAnimatedStyle(() => ({
    opacity: ambientGlowOpacity.value,
    transform: [{ scale: ambientGlowScale.value }],
  }));

  const logoContainerStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const sweepStyle = useAnimatedStyle(() => ({
    opacity: sweepOpacity.value,
    transform: [{ translateX: sweepTranslateX.value }, { skewX: '-22deg' }],
  }));

  const primaryRingStyle = useAnimatedStyle(() => ({
    opacity: ringArcOpacity.value,
    transform: [{ rotate: `${ringRotationDeg.value}deg` }],
  }));

  const secondaryRingStyle = useAnimatedStyle(() => ({
    opacity: ringArcOpacity.value * 0.85,
    transform: [{ rotate: `${ringCounterRotationDeg.value}deg` }],
  }));

  const sparksStyle = useAnimatedStyle(() => ({
    opacity: sparksOpacity.value,
    transform: [{ scale: sparksScale.value }],
  }));

  const boltCoverStyle = useAnimatedStyle(() => ({
    opacity: boltCoverOpacity.value,
  }));

  const dynamicBoltStyle = useAnimatedStyle(() => ({
    opacity: boltOpacity.value,
    transform: [
      { translateX: boltTranslateX.value },
      { translateY: boltTranslateY.value },
      { rotate: `${boltRotateDeg.value}deg` },
      { scale: boltScale.value },
    ],
  }));

  const ghostBoltStyle = useAnimatedStyle(() => ({
    opacity: ghostBoltOpacity.value,
    transform: [
      { translateX: ghostTranslateX.value },
      { translateY: ghostTranslateY.value },
      { rotate: `${ghostRotateDeg.value}deg` },
      { scale: 1.03 },
    ],
  }));

  const finalPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  const haloSize = size * 1.56;

  return (
    <View style={[styles.outerStage, { width: haloSize, height: haloSize }]}>
      {/* Stage 1 & 7: Electric-Blue Ambient Glow */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.centeredLayer,
          { width: haloSize, height: haloSize },
          ambientGlowStyle,
        ]}>
        <Svg width={haloSize} height={haloSize} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="ambientBlueGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#60A5FA" stopOpacity="0.65" />
              <Stop offset="45%" stopColor="#2563EB" stopOpacity="0.34" />
              <Stop offset="78%" stopColor="#1D4ED8" stopOpacity="0.1" />
              <Stop offset="100%" stopColor="#04070E" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#ambientBlueGlow)" />
        </Svg>
      </Animated.View>

      {/* Main Clipped Logo Stage preserving exact original logo */}
      <Animated.View
        style={[
          styles.logoCard,
          {
            width: size,
            height: size,
            borderRadius,
          },
          logoContainerStyle,
        ]}>
        {/* Untouched Original OMNICALC Logo Image */}
        <Image
          source={require('../../../assets/images/omnicalc-icon.png')}
          style={{ width: size, height: size }}
          contentFit="contain"
          cachePolicy="memory-disk"
          accessibilityLabel="OMNICALC official logo"
        />

        {/* Soft center cavity cover active ONLY during brief lightning detachment */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, boltCoverStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="cavityBlueFade" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#2312A6" stopOpacity="0.96" />
                <Stop offset="68%" stopColor="#2D15A8" stopOpacity="0.88" />
                <Stop offset="100%" stopColor="#2D15A8" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="26" fill="url(#cavityBlueFade)" />
          </Svg>
        </Animated.View>

        {/* Stage 3a: Primary Electric Arcs Circulating Around Inner O Rim */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, primaryRingStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Circle
              cx="50"
              cy="50"
              r="28.5"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4.2"
              strokeOpacity="0.28"
              strokeDasharray="24 20 10 18"
              strokeLinecap="round"
            />
            <Circle
              cx="50"
              cy="50"
              r="28.5"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="1.5"
              strokeOpacity="0.95"
              strokeDasharray="16 26 8 22"
              strokeLinecap="round"
            />
            <Path
              d="M 22 46 Q 26 32 36 25 M 78 55 Q 74 69 63 75"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <Circle cx="36" cy="25" r="1.7" fill="#FFFFFF" />
            <Circle cx="63" cy="75" r="1.7" fill="#38BDF8" />
          </Svg>
        </Animated.View>

        {/* Stage 3b: Counter-Orbiting Electric Sparks Inside the O */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, secondaryRingStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Circle
              cx="50"
              cy="50"
              r="31"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="1.6"
              strokeOpacity="0.72"
              strokeDasharray="12 32 6 38"
              strokeLinecap="round"
            />
            <Circle cx="23" cy="36" r="1.4" fill="#BAE6FD" />
            <Circle cx="77" cy="64" r="1.5" fill="#FFFFFF" />
          </Svg>
        </Animated.View>

        {/* Stage 4: Electric Sparks & Radial Burst Around Original Lightning Symbol */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, sparksStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="boltAura" cx="50%" cy="50%" r="48%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
                <Stop offset="45%" stopColor="#38BDF8" stopOpacity="0.32" />
                <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="34" fill="url(#boltAura)" />
            {LOGO_SPARK_PARTICLES.map((spark) => (
              <React.Fragment key={spark.id}>
                <Path
                  d={spark.bolt}
                  fill="none"
                  stroke="#BAE6FD"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Circle cx={spark.cx} cy={spark.cy} r={spark.r} fill="#FFFFFF" />
              </React.Fragment>
            ))}
          </Svg>
        </Animated.View>

        {/* Stage 5 Ghost Trail: Trailing Electric Lightning Silhouette */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, ghostBoltStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Polygon
              points={ORIGINAL_BOLT_POLYGON}
              fill="#38BDF8"
              fillOpacity="0.28"
              stroke="#7DD3FC"
              strokeWidth="1.8"
            />
          </Svg>
        </Animated.View>

        {/* Stage 5 & 6 Dynamic Bolt: Moves Within O & Smoothly Returns to Exact Original Position */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, dynamicBoltStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Defs>
              <SvgLinearGradient id="chargedGoldBolt" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#FFFBEB" />
                <Stop offset="45%" stopColor="#FDE68A" />
                <Stop offset="100%" stopColor="#D97706" />
              </SvgLinearGradient>
            </Defs>
            {/* Outer blue-white electric aura */}
            <Polygon
              points={ORIGINAL_BOLT_POLYGON}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.6"
              strokeOpacity="0.6"
              strokeLinejoin="round"
            />
            {/* Exact faceted bolt geometry matching original */}
            <Polygon
              points={ORIGINAL_BOLT_POLYGON}
              fill="url(#chargedGoldBolt)"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <Polygon points={ORIGINAL_BOLT_INNER_HIGHLIGHT} fill="#FFFFFF" fillOpacity="0.55" />
          </Svg>
        </Animated.View>

        {/* Stage 2: Cinematic Metallic-White & Electric-Blue Diagonal Light Sweep */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sweepContainer,
            {
              width: size * 0.62,
              height: size * 1.45,
              top: -size * 0.22,
            },
            sweepStyle,
          ]}>
          <Svg width={size * 0.62} height={size * 1.45} viewBox="0 0 60 100" preserveAspectRatio="none">
            <Defs>
              <SvgLinearGradient id="cinematicBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                <Stop offset="28%" stopColor="#38BDF8" stopOpacity="0.34" />
                <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
                <Stop offset="70%" stopColor="#7DD3FC" stopOpacity="0.38" />
                <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="0" y="0" width="60" height="100" fill="url(#cinematicBeam)" />
          </Svg>
        </Animated.View>
      </Animated.View>

      {/* Stage 7: Final Crisp Electric Shockwave Pulse */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.centeredLayer,
          { width: size, height: size },
          finalPulseStyle,
        ]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2.8"
            strokeOpacity="0.85"
          />
          <Circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.0"
            strokeOpacity="0.9"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerStage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCard: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sweepContainer: {
    position: 'absolute',
    left: 0,
  },
});
