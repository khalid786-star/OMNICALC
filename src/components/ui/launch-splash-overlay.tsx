import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { AnimatedOmniLogo } from '@/components/ui/animated-omni-logo';
import { LOGO_SEQUENCE_TIMING } from '@/constants/logo-animation';
import { MOTION_EASING, useMotionEnabled } from '@/constants/motion';
import { Fonts } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

let hasPlayedColdLaunchSequence = false;

interface LaunchSplashOverlayProps {
  onFinish?: () => void;
}

export function LaunchSplashOverlay({ onFinish }: LaunchSplashOverlayProps) {
  const motionEnabled = useMotionEnabled();
  const { playSound, triggerHaptic, releaseStartupAudio } = useAppContext();
  const [exited, setExited] = useState(false);

  const hasStartedRef = useRef(false);
  const finishedRef = useRef(false);
  const playSoundRef = useRef(playSound);
  const triggerHapticRef = useRef(triggerHaptic);
  const releaseStartupAudioRef = useRef(releaseStartupAudio);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    playSoundRef.current = playSound;
    triggerHapticRef.current = triggerHaptic;
    releaseStartupAudioRef.current = releaseStartupAudio;
    onFinishRef.current = onFinish;
  }, [playSound, triggerHaptic, releaseStartupAudio, onFinish]);

  const containerOpacity = useSharedValue(1);
  const labelOpacity = useSharedValue(motionEnabled ? 0 : 1);
  const progressFraction = useSharedValue(motionEnabled ? 0.16 : 1);

  const completeSplash = useCallback((playReadyTone: boolean) => {
    if (finishedRef.current) {
      return;
    }
    finishedRef.current = true;
    if (playReadyTone) {
      playSoundRef.current('homeReady');
    }
    setExited(true);
    onFinishRef.current?.();
    setTimeout(() => {
      releaseStartupAudioRef.current();
    }, 320);
  }, []);

  useEffect(() => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;

    const shouldPlayStartupAudio = !hasPlayedColdLaunchSequence;
    if (shouldPlayStartupAudio) {
      hasPlayedColdLaunchSequence = true;
    }

    if (!motionEnabled) {
      completeSplash(shouldPlayStartupAudio);
      return;
    }

    let activationTimer: ReturnType<typeof setTimeout> | null = null;
    if (shouldPlayStartupAudio) {
      playSoundRef.current('appLaunch');
      activationTimer = setTimeout(() => {
        if (!finishedRef.current) {
          playSoundRef.current('logoActivation');
          triggerHapticRef.current('light');
        }
      }, LOGO_SEQUENCE_TIMING.finalPulseStartMs);
    }

    labelOpacity.value = withDelay(
      Math.round(LOGO_SEQUENCE_TIMING.introDurationMs * 0.55),
      withTiming(1, {
        duration: 280,
        easing: MOTION_EASING,
      })
    );

    progressFraction.value = withTiming(1, {
      duration: Math.max(300, LOGO_SEQUENCE_TIMING.totalSequenceMs - 100),
      easing: MOTION_EASING,
    });

    containerOpacity.value = withDelay(
      LOGO_SEQUENCE_TIMING.totalSequenceMs,
      withTiming(
        0,
        { duration: LOGO_SEQUENCE_TIMING.exitFadeMs, easing: MOTION_EASING },
        (finished) => {
          if (finished) {
            runOnJS(completeSplash)(shouldPlayStartupAudio);
          }
        }
      )
    );

    // Hard JS safety timer so splash NEVER permanently blocks Home on slow/interrupted devices
    const safetyTimer = setTimeout(() => {
      completeSplash(shouldPlayStartupAudio);
    }, LOGO_SEQUENCE_TIMING.totalSequenceMs + LOGO_SEQUENCE_TIMING.exitFadeMs + 220);

    return () => {
      if (activationTimer) {
        clearTimeout(activationTimer);
      }
      clearTimeout(safetyTimer);
    };
  }, [completeSplash, containerOpacity, labelOpacity, motionEnabled, progressFraction]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressFraction.value * 100)}%`,
  }));

  if (exited) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.overlay, containerStyle]}>
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="splashCyanGlow" cx="35%" cy="42%" r="55%">
            <Stop offset="0%" stopColor="#12D9FF" stopOpacity="0.24" />
            <Stop offset="60%" stopColor="#087BFF" stopOpacity="0.1" />
            <Stop offset="100%" stopColor="#050B20" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="splashVioletGlow" cx="72%" cy="62%" r="58%">
            <Stop offset="0%" stopColor="#8B45FF" stopOpacity="0.22" />
            <Stop offset="60%" stopColor="#6328E8" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#050B20" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#splashCyanGlow)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#splashVioletGlow)" />
      </Svg>

      <View style={styles.center}>
        <AnimatedOmniLogo size={156} borderRadius={32} animate={motionEnabled} />
        <Animated.View style={[styles.textWrap, textStyle]}>
          <Text style={styles.brandTitle}>OMNICALC</Text>
          <Text style={styles.brandTagline}>Calculate Everything</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFillWrap, progressStyle]}>
              <Svg width="100%" height="100%" viewBox="0 0 100 10" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="splashProgressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor="#12D9FF" />
                    <Stop offset="55%" stopColor="#087BFF" />
                    <Stop offset="100%" stopColor="#8B45FF" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="10" fill="url(#splashProgressGrad)" />
              </Svg>
            </Animated.View>
          </View>
          <Text style={styles.loadingHint}>Loading Your Calculator...</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#050B20',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  center: {
    alignItems: 'center',
    gap: 4,
  },
  textWrap: {
    alignItems: 'center',
    gap: 4,
    marginTop: -10,
  },
  brandTitle: {
    color: '#F5F8FF',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  brandTagline: {
    color: '#12D9FF',
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: Fonts.sans,
  },
  progressTrack: {
    marginTop: 18,
    width: 176,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(169, 185, 216, 0.16)',
    overflow: 'hidden',
  },
  progressFillWrap: {
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  loadingHint: {
    marginTop: 6,
    color: '#A9B9D8',
    fontSize: 11,
    fontWeight: '600',
  },
});
