import { Easing, useReducedMotion } from 'react-native-reanimated';

import { useOptionalAppContext } from '@/context/app-context';

/**
 * Shared motion tokens. Screens, cards, tabs, results and press feedback
 * should read from here instead of inventing new durations.
 */
export const MOTION_TIMING = {
  pressInMs: 75,
  pressOutMs: 110,
  quickMs: 160,
  cardMs: 220,
  staggerMs: 36,
  tabMs: 200,
  resultMs: 340,
  backGuardMs: 200,
  screenMs: 180,
  splashIntroMs: 200,
  splashHoldMs: 200,
  splashExitMs: 240,
} as const;

export const MOTION_DISTANCE = {
  cardEnterY: 12,
  pressScale: 0.975,
} as const;

export const MOTION_EASING = Easing.out(Easing.cubic);

/** Native stack options shared by every pushed screen, including Android back. */
export function stackMotionOptions(motionEnabled: boolean) {
  return {
    headerShown: false as const,
    contentStyle: { backgroundColor: 'transparent' as const },
    animation: motionEnabled ? ('slide_from_right' as const) : ('none' as const),
    animationDuration: MOTION_TIMING.screenMs,
    gestureEnabled: true,
    fullScreenGestureEnabled: true,
    freezeOnBlur: true,
  };
}

/**
 * Combines the user's in-app Animations setting with the OS reduced-motion preference.
 */
export function useMotionEnabled(): boolean {
  const ctx = useOptionalAppContext();
  const osReduced = useReducedMotion();
  return (ctx?.animationsEnabled ?? true) && !osReduced;
}
