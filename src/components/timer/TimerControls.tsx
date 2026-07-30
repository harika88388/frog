import type { TimerState } from '../../ipc/contracts';

interface TimerControlsProps {
  timerState: TimerState;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function TimerControls({
  timerState,
  onStart,
  onPause,
  onReset,
}: TimerControlsProps): JSX.Element {
  const isRunning = timerState.status === 'running';

  return (
    <div className="timer-controls">
      {isRunning ? (
        <button type="button" className="btn-control btn-primary" onClick={onPause}>
          Pause
        </button>
      ) : (
        <button type="button" className="btn-control btn-primary" onClick={onStart}>
          {timerState.status === 'paused' ? 'Resume' : 'Start Focus'}
        </button>
      )}
      <button type="button" className="btn-control" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
