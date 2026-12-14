import React from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { useOptionalAppContext } from '@/context/app-context';
import type { HapticPattern, SoundEventName } from '@/services/sound-events';

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  pressedScale?: number;
  pressedOpacity?: number;
  soundEvent?: SoundEventName | 'none';
  haptic?: HapticPattern | 'none';
  children: React.ReactNode;
}

const ReanimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  style,
  pressedScale = 0.97,
  pressedOpacity = 0.88,
  soundEvent = 'navigationTap',
  haptic = 'light',
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  children,
  ...rest
}: AnimatedPressableProps) {
  const motionEnabled = useMotionEnabled();
  const app = useOptionalAppContext();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <ReanimatedPressable
      {...rest}
      disabled={disabled}
      onPress={
        onPress
          ? (event) => {
              if (!disabled && (soundEvent !== 'none' || haptic !== 'none')) {
                app?.triggerFeedback(soundEvent, haptic);
              }
              onPress(event);
            }
          : undefined
      }
      onPressIn={(event) => {
        if (motionEnabled) {
          scale.set(
            withTiming(pressedScale, {
              duration: MOTION_TIMING.pressInMs,
              easing: MOTION_EASING,
            })
          );
          opacity.set(
            withTiming(pressedOpacity, {
              duration: MOTION_TIMING.pressInMs,
              easing: MOTION_EASING,
            })
          );
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (motionEnabled) {
          scale.set(
            withTiming(1, {
              duration: MOTION_TIMING.pressOutMs,
              easing: MOTION_EASING,
            })
          );
          opacity.set(
            withTiming(1, {
              duration: MOTION_TIMING.pressOutMs,
              easing: MOTION_EASING,
            })
          );
        }
        onPressOut?.(event);
      }}
      style={[style, animatedStyle]}>
      {children}
    </ReanimatedPressable>
  );
}
