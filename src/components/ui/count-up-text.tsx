import React, { useEffect } from 'react';
import { type StyleProp, type TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';

interface CountUpTextProps {
  display: string;
  numericValue?: number;
  style?: StyleProp<TextStyle>;
}

/**
 * Smooth roll-up reveal for the final exact result text without mutating digits
 * through misleading intermediate values.
 */
export function CountUpText({ display, style }: CountUpTextProps) {
  const motionEnabled = useMotionEnabled();
  const translateY = useSharedValue(motionEnabled ? 6 : 0);
  const opacity = useSharedValue(motionEnabled ? 0.15 : 1);

  useEffect(() => {
    if (!motionEnabled) {
      translateY.value = 0;
      opacity.value = 1;
      return;
    }
    translateY.value = 6;
    opacity.value = 0.2;
    translateY.value = withTiming(0, {
      duration: MOTION_TIMING.cardMs,
      easing: MOTION_EASING,
    });
    opacity.value = withTiming(1, {
      duration: MOTION_TIMING.cardMs,
      easing: MOTION_EASING,
    });
  }, [display, motionEnabled, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.Text style={[style, animStyle]} selectable>
      {display}
    </Animated.Text>
  );
}
