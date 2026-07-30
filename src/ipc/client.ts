import type { TimerState, Unsubscribe } from './contracts';

export function togglePopover(): Promise<void> {
  return window.appApi.popover.toggle();
}

export function notifyPopoverHideComplete(): Promise<void> {
  return window.appApi.popover.notifyHideComplete();
}

export function onPopoverWillShow(listener: () => void): Unsubscribe {
  return window.appApi.popover.onWillShow(listener);
}

export function onPopoverWillHide(listener: () => void): Unsubscribe {
  return window.appApi.popover.onWillHide(listener);
}

export function startTimer(): Promise<void> {
  return window.appApi.timer.start();
}

export function pauseTimer(): Promise<void> {
  return window.appApi.timer.pause();
}

export function resetTimer(): Promise<void> {
  return window.appApi.timer.reset();
}

export function onTimerState(listener: (state: TimerState) => void): Unsubscribe {
  return window.appApi.timer.onState(listener);
}

export function onTimerComplete(listener: () => void): Unsubscribe {
  return window.appApi.timer.onComplete(listener);
}
