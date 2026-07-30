import { useEffect, useRef, useState } from 'react';
import { ANIMATION_TOKENS } from '../../shared/animation-tokens';

export function useBlinkLoop(active: boolean): boolean {
  const [isBlinking, setIsBlinking] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const blinkDurationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!active) {
      setIsBlinking(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (blinkDurationRef.current) clearTimeout(blinkDurationRef.current);
      return;
    }

    const scheduleNextBlink = (): void => {
      const min = ANIMATION_TOKENS.blink.minIntervalMs;
      const max = ANIMATION_TOKENS.blink.maxIntervalMs;
      const randomInterval = Math.floor(Math.random() * (max - min)) + min;

      timerRef.current = setTimeout(() => {
        setIsBlinking(true);

        blinkDurationRef.current = setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, ANIMATION_TOKENS.blink.durationMs);
      }, randomInterval);
    };

    scheduleNextBlink();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (blinkDurationRef.current) clearTimeout(blinkDurationRef.current);
    };
  }, [active]);

  return isBlinking;
}
