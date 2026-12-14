import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import type { HapticPattern } from './sound-events';

let lastHapticAtMs = 0;
const MIN_HAPTIC_GAP_MS = 24;

/**
 * Triggers non-blocking subtle platform haptics using Android HapticFeedbackConstants
 * (no VIBRATE permission required) or iOS UIKit haptic generators.
 */
export function triggerHapticPattern(pattern: HapticPattern, enabled: boolean): void {
  if (!enabled || pattern === 'none' || Platform.OS === 'web') {
    return;
  }

  const now = Date.now();
  if (now - lastHapticAtMs < MIN_HAPTIC_GAP_MS) {
    return;
  }
  lastHapticAtMs = now;

  try {
    if (Platform.OS === 'android') {
      switch (pattern) {
        case 'medium':
          void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click);
          return;
        case 'selection':
          void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Clock_Tick);
          return;
        case 'success':
          void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
          return;
        case 'warning':
          void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Reject);
          return;
        case 'light':
        default:
          void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Keyboard_Tap);
          return;
      }
    }

    switch (pattern) {
      case 'medium':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      case 'selection':
        void Haptics.selectionAsync();
        return;
      case 'success':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'warning':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      case 'light':
      default:
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
    }
  } catch {
    // Graceful no-op when native haptic hardware or module is unavailable
  }
}
