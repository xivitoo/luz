import {useCallback, useEffect, useRef, useState} from 'react';

const INITIAL_DELAY_MS = 120_000; // 2 minutes
const REPEAT_DELAY_MS = 600_000; // 10 minutes

export function useKofiPrompt() {
  const [isVisible, setIsVisible] = useState(false);
  const nextShowAtRef = useRef<number>(Date.now() + INITIAL_DELAY_MS);
  const timerRef = useRef<number | null>(null);

  const scheduleCheck = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const remaining = Math.max(0, nextShowAtRef.current - Date.now());
    timerRef.current = window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        setIsVisible(true);
      }
    }, remaining);
  }, []);

  useEffect(() => {
    scheduleCheck();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!isVisible && Date.now() >= nextShowAtRef.current) {
          setIsVisible(true);
        } else if (!isVisible) {
          scheduleCheck();
        }
      } else if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isVisible, scheduleCheck]);

  const dismissPrompt = useCallback(() => {
    setIsVisible(false);
    nextShowAtRef.current = Date.now() + REPEAT_DELAY_MS;
    scheduleCheck();
  }, [scheduleCheck]);

  return {
    isVisible,
    dismissPrompt,
  };
}
