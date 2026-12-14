import React from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';

interface EnterItemProps {
  index?: number;
  children: React.ReactNode;
}

/** One-shot staggered entrance. Does not loop, so cards stay still after they appear. */
export function EnterItem({ index = 0, children }: EnterItemProps) {
  const motionEnabled = useMotionEnabled();
  const delay = Math.min(Math.max(index, 0), 10) * MOTION_TIMING.staggerMs;

  return (
    <Animated.View
      entering={
        motionEnabled
          ? FadeInDown.delay(delay).duration(MOTION_TIMING.cardMs).easing(MOTION_EASING)
          : undefined
      }>
      {children}
    </Animated.View>
  );
}
