import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Manages a temporary boolean or key flag (such as "Copied" feedback) with
 * automatic timeout cleanup on re-trigger or component unmount.
 */
export function useTransientFlag(durationMs = 1400): {
  activeKey: string | null;
  trigger: (key?: string) => void;
  clear: () => void;
} {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clear = useCallback(() => {
    clearTimer();
    setActiveKey(null);
  }, [clearTimer]);

  const trigger = useCallback(
    (key = 'default') => {
      clearTimer();
      setActiveKey(key);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setActiveKey(null);
      }, durationMs);
    },
    [clearTimer, durationMs]
  );

  useEffect(() => clearTimer, [clearTimer]);

  return { activeKey, trigger, clear };
}
