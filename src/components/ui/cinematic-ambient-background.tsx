import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, View, useWindowDimensions } from 'react-native';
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
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import {
  AMBIENT_LIGHTING_TIMING,
  CINEMATIC_DUST_PARTICLES,
  type DustParticleSpec,
} from '@/constants/ambient-lighting';
import { useMotionEnabled } from '@/constants/motion';
import { useAppContext } from '@/context/app-context';

const LuminousDustParticle = React.memo(function LuminousDustParticle({
  spec,
  screenWidth,
  screenHeight,
  isDark,
  motionEnabled,
}: {
  spec: DustParticleSpec;
  screenWidth: number;
  screenHeight: number;
  isDark: boolean;
  motionEnabled: boolean;
}) {
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const twinkle = useSharedValue(spec.baseOpacity);

  useEffect(() => {
    if (!motionEnabled) {
      cancelAnimation(dx);
      cancelAnimation(dy);
      cancelAnimation(twinkle);
      dx.value = 0;
      dy.value = 0;
      twinkle.value = spec.baseOpacity * 0.7;
      return;
    }

    const timerId = setTimeout(() => {
      dx.value = withRepeat(
        withTiming(spec.driftX, {
          duration: spec.driftDurationMs,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      );

      dy.value = withRepeat(
        withTiming(spec.driftY, {
          duration: Math.round(spec.driftDurationMs * 1.15),
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      );

      twinkle.value = withRepeat(
        withSequence(
          withTiming(spec.baseOpacity * 1.25, {
            duration: Math.round(spec.twinkleDurationMs * 0.5),
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(spec.baseOpacity * 0.45, {
            duration: Math.round(spec.twinkleDurationMs * 0.5),
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        false
      );
    }, 350);
    return () => {
      clearTimeout(timerId);
      cancelAnimation(dx);
      cancelAnimation(dy);
      cancelAnimation(twinkle);
    };
  }, [
    dx,
    dy,
    motionEnabled,
    spec.baseOpacity,
    spec.driftDurationMs,
    spec.driftX,
    spec.driftY,
    spec.twinkleDurationMs,
    twinkle,
  ]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: twinkle.value,
    transform: [{ translateX: dx.value }, { translateY: dy.value }],
  }));

  const left = (spec.xPct / 100) * screenWidth;
  const top = (spec.yPct / 100) * screenHeight;
  const dotColor = isDark
    ? spec.tone === 'white'
      ? '#12D9FF'
      : spec.tone === 'ice'
        ? '#38BDF8'
        : '#8B45FF'
    : spec.tone === 'white'
      ? '#93C5FD'
      : spec.tone === 'ice'
        ? '#60A5FA'
        : '#A78BFA';

  const outerSize = spec.size * 3.4;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particleWrap,
        {
          left,
          top,
          width: outerSize,
          height: outerSize,
          borderRadius: outerSize / 2,
          backgroundColor: dotColor,
        },
        animStyle,
      ]}
      />
    );
});

/**
 * Shared atmospheric ambient lighting background across all OMNICALC screens.
 * Uses occasional subtle icy-blue/white/silver light sweeps, soft edge volumetric
 * illumination, and delicate drifting dust particles while keeping UI legible and calm.
 */
export const CinematicAmbientBackground = React.memo(function CinematicAmbientBackground() {
  const { colorScheme, colors } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const { width, height } = useWindowDimensions();
  const isDark = colorScheme === 'dark';

  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
      };
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });
    return () => {
      sub.remove();
    };
  }, []);

  const activeMotion = motionEnabled && isScreenFocused && isAppActive;

  const diagX = useSharedValue(-width * 0.9);
  const diagOpacity = useSharedValue(0);

  const horizY = useSharedValue(-height * 0.25);
  const horizOpacity = useSharedValue(0);

  useEffect(() => {
    const T = AMBIENT_LIGHTING_TIMING;
    if (!activeMotion) {
      cancelAnimation(diagX);
      cancelAnimation(diagOpacity);
      cancelAnimation(horizY);
      cancelAnimation(horizOpacity);
      diagOpacity.value = 0;
      horizOpacity.value = 0;
      return;
    }

    // Defer ambient sweep loops until transition frames settle
    diagX.value = -width * 0.9;
    diagOpacity.value = 0;
    horizY.value = -height * 0.2;
    horizOpacity.value = 0;

    const timerId = setTimeout(() => {
      diagX.value = withRepeat(
        withSequence(
          withDelay(1200, withTiming(width * 1.35, { duration: T.diagonalSweepTravelMs, easing: Easing.inOut(Easing.quad) })),
          withDelay(T.diagonalSweepRestMs, withTiming(-width * 0.9, { duration: 1 }))
        ),
        -1,
        false
      );

      diagOpacity.value = withRepeat(
        withSequence(
          withDelay(1200, withTiming(isDark ? 0.55 : 0.35, { duration: Math.round(T.diagonalSweepTravelMs * 0.38), easing: Easing.out(Easing.quad) })),
          withTiming(0, { duration: Math.round(T.diagonalSweepTravelMs * 0.62), easing: Easing.in(Easing.quad) }),
          withDelay(T.diagonalSweepRestMs + 1, withTiming(0, { duration: 1 }))
        ),
        -1,
        false
      );

      horizY.value = withRepeat(
        withSequence(
          withDelay(4800, withTiming(height * 1.15, { duration: T.horizontalSweepTravelMs, easing: Easing.inOut(Easing.sin) })),
          withDelay(T.horizontalSweepRestMs, withTiming(-height * 0.2, { duration: 1 }))
        ),
        -1,
        false
      );

      horizOpacity.value = withRepeat(
        withSequence(
          withDelay(4800, withTiming(isDark ? 0.42 : 0.26, { duration: Math.round(T.horizontalSweepTravelMs * 0.4), easing: Easing.out(Easing.sin) })),
          withTiming(0, { duration: Math.round(T.horizontalSweepTravelMs * 0.6), easing: Easing.in(Easing.sin) }),
          withDelay(T.horizontalSweepRestMs + 1, withTiming(0, { duration: 1 }))
        ),
        -1,
        false
      );
    }, 350);
    return () => {
      clearTimeout(timerId);
      cancelAnimation(diagX);
      cancelAnimation(diagOpacity);
      cancelAnimation(horizY);
      cancelAnimation(horizOpacity);
    };
  }, [activeMotion, diagOpacity, diagX, height, horizOpacity, horizY, isDark, width]);

  const diagSweepStyle = useAnimatedStyle(() => ({
    opacity: diagOpacity.value,
    transform: [{ translateX: diagX.value }, { skewX: '-24deg' }],
  }));

  const horizSweepStyle = useAnimatedStyle(() => ({
    opacity: horizOpacity.value,
    transform: [{ translateY: horizY.value }],
  }));

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        { backgroundColor: colors.background },
      ]}>
      {/* Soft Edge Volumetric Ambient Illumination */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="topEdgeVolumetric" cx="20%" cy="6%" r="72%">
            <Stop
              offset="0%"
              stopColor={isDark ? '#12D9FF' : '#93C5FD'}
              stopOpacity={isDark ? '0.18' : '0.18'}
            />
            <Stop
              offset="48%"
              stopColor={isDark ? '#087BFF' : '#E0F2FE'}
              stopOpacity={isDark ? '0.10' : '0.10'}
            />
            <Stop offset="100%" stopColor={colors.background} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="bottomEdgeVolumetric" cx="86%" cy="90%" r="68%">
            <Stop
              offset="0%"
              stopColor={isDark ? '#8B45FF' : '#BAE6FD'}
              stopOpacity={isDark ? '0.15' : '0.15'}
            />
            <Stop
              offset="52%"
              stopColor={isDark ? '#6328E8' : '#DBEAFE'}
              stopOpacity={isDark ? '0.07' : '0.06'}
            />
            <Stop offset="100%" stopColor={colors.background} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#topEdgeVolumetric)" />
        <Rect x="0" y="0" width={width} height={height} fill="url(#bottomEdgeVolumetric)" />
      </Svg>

      {/* Thin Diagonal Light Sweep */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.diagSweepWrap,
          { width: Math.max(150, width * 0.42), height: height * 1.25 },
          diagSweepStyle,
        ]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="diagSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#12D9FF" stopOpacity="0" />
              <Stop offset="34%" stopColor="#087BFF" stopOpacity={isDark ? '0.11' : '0.08'} />
              <Stop offset="50%" stopColor="#12D9FF" stopOpacity={isDark ? '0.18' : '0.20'} />
              <Stop offset="66%" stopColor="#8B45FF" stopOpacity={isDark ? '0.09' : '0.09'} />
              <Stop offset="100%" stopColor="#8B45FF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill="url(#diagSweepGrad)" />
        </Svg>
      </Animated.View>

      {/* Soft Horizontal Reflective Shimmer */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.horizSweepWrap,
          { width, height: 120 },
          horizSweepStyle,
        ]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="horizSweepGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#087BFF" stopOpacity="0" />
              <Stop offset="48%" stopColor={isDark ? '#12D9FF' : '#93C5FD'} stopOpacity={isDark ? '0.14' : '0.18'} />
              <Stop offset="100%" stopColor="#8B45FF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill="url(#horizSweepGrad)" />
        </Svg>
      </Animated.View>

      {/* Slow Drifting Luminous Dust Particles (lightweight views capped to 4) */}
      {CINEMATIC_DUST_PARTICLES.slice(0, 4).map((particle) => (
        <LuminousDustParticle
          key={particle.id}
          spec={particle}
          screenWidth={width}
          screenHeight={height}
          isDark={isDark}
          motionEnabled={activeMotion}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
  diagSweepWrap: {
    position: 'absolute',
    top: -40,
    left: 0,
  },
  horizSweepWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  particleWrap: {
    position: 'absolute',
  },
});
