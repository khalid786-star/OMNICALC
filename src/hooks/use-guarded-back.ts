import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Keyboard } from 'react-native';

import { MOTION_TIMING } from '@/constants/motion';

/**
 * Collapses rapid Back taps into a single router.back().
 * Dismisses any active keypad and clears guard timers cleanly on unmount.
 */
export function useGuardedBack() {
  const router = useRouter();
  const locked = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return useCallback(() => {
    if (locked.current) return;
    Keyboard.dismiss();
    if (!router.canGoBack()) {
      router.replace('/');
      return;
    }
    locked.current = true;
    router.back();
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      locked.current = false;
      timerRef.current = null;
    }, MOTION_TIMING.backGuardMs);
  }, [router]);
}
