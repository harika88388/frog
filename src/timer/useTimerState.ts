import { useEffect, useState } from 'react';
import type { TimerState } from '../ipc/contracts';
import { onTimerState, pauseTimer, resetTimer, startTimer } from '../ipc/client';

const initialTimerState: TimerState = {
  status: 'stopped',
  remainingMs: 25 * 60 * 1000,
  totalMs: 25 * 60 * 1000,
  mode: 'focus',
};

export function useTimerState(): {
  timerState: TimerState;
  start: () => Promise<void>;
  pause: () => Promise<void>;
  reset: () => Promise<void>;
} {
  const [timerState, setTimerState] = useState<TimerState>(initialTimerState);

  useEffect(() => {
    const unsubscribe = onTimerState((newState) => {
      setTimerState(newState);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    timerState,
    start: startTimer,
    pause: pauseTimer,
    reset: resetTimer,
  };
}
