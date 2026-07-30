import { useCallback, useEffect, useRef, useState } from 'react';
import { onTimerComplete } from '../../ipc/client';
import { ANIMATION_TOKENS } from '../../shared/animation-tokens';

export type TonguePhase = 'idle' | 'extend' | 'retract';

export function useTongueLoop(active: boolean): TonguePhase {
  const [phase, setPhase] = useState<TonguePhase>('idle');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const phaseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerTongueFlick = useCallback((): void => {
    if (phase !== 'idle') return;

    setPhase('extend');
    phaseTimeoutRef.current = setTimeout(() => {
      setPhase('retract');
      phaseTimeoutRef.current = setTimeout(() => {
        setPhase('idle');
      }, ANIMATION_TOKENS.tongue.retractDurationMs);
    }, ANIMATION_TOKENS.tongue.extendDurationMs);
  }, [phase]);

  useEffect(() => {
    if (!active) {
      setPhase('idle');
      if (timerRef.current) clearTimeout(timerRef.current);
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      return;
    }

    // Subscribe to timer completion reward event
    const unsubscribeComplete = onTimerComplete(() => {
      triggerTongueFlick();
    });

    // Schedule occasional idle tongue flick (every 10-18 seconds)
    const scheduleNextIdleFlick = (): void => {
      const randomDelay = Math.floor(Math.random() * 8000) + 10000;
      timerRef.current = setTimeout(() => {
        triggerTongueFlick();
        scheduleNextIdleFlick();
      }, randomDelay);
    };

    scheduleNextIdleFlick();

    return () => {
      unsubscribeComplete();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    };
  }, [active, triggerTongueFlick]);

  return phase;
}
