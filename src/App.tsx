import { useEffect, useState } from 'react';
import { Character } from './components/character/Character';
import { PopoverFrame } from './components/PopoverFrame';
import { TimerControls } from './components/timer/TimerControls';
import { TimerDisplay } from './components/timer/TimerDisplay';
import { onPopoverWillHide, onPopoverWillShow } from './ipc/client';
import './styles/popover.css';
import { useTimerState } from './timer/useTimerState';

function App(): JSX.Element {
  const [isVisible, setIsVisible] = useState(false);
  const { timerState, start, pause, reset } = useTimerState();

  useEffect(() => {
    const unsubscribeShow = onPopoverWillShow(() => {
      setIsVisible(true);
    });
    const unsubscribeHide = onPopoverWillHide(() => {
      setIsVisible(false);
    });

    return () => {
      unsubscribeShow();
      unsubscribeHide();
    };
  }, []);

  return (
    <PopoverFrame>
      <Character active={isVisible} />
      <TimerDisplay timerState={timerState} />
      <TimerControls
        timerState={timerState}
        onStart={() => void start()}
        onPause={() => void pause()}
        onReset={() => void reset()}
      />
    </PopoverFrame>
  );
}

export default App;
