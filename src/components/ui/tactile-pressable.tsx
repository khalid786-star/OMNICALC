import React from 'react';
import { Pressable, type PressableProps } from 'react-native';

import { useOptionalAppContext } from '@/context/app-context';
import type { HapticPattern, SoundEventName } from '@/services/sound-events';

export interface TactilePressableProps extends PressableProps {
  soundEvent?: SoundEventName | 'none';
  haptic?: HapticPattern | 'none';
}

/**
 * Lightweight drop-in Pressable replacement that triggers non-blocking sound and
 * haptic feedback cleanly on tap across option pills, unit selectors, and chips.
 */
export function TactilePressable({
  soundEvent = 'toggle',
  haptic = 'selection',
  onPress,
  disabled,
  ...rest
}: TactilePressableProps) {
  const app = useOptionalAppContext();

  return (
    <Pressable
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
    />
  );
}
