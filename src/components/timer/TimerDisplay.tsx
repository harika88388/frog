import type { TimerState } from '../../ipc/contracts';

interface TimerDisplayProps {
  timerState: TimerState;
}

export function TimerDisplay({ timerState }: TimerDisplayProps): JSX.Element {
  const totalSeconds = Math.max(0, Math.floor(timerState.remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const statusLabel =
    timerState.status === 'running'
      ? 'Focusing'
      : timerState.status === 'paused'
        ? 'Paused'
        : timerState.status === 'complete'
          ? 'Completed!'
          : 'Ready';

  return (
    <div className="timer-display">
      <div className="timer-digits">{formattedTime}</div>
      <div className="timer-label">{statusLabel}</div>
    </div>
  );
}
