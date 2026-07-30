export type Unsubscribe = () => void;

export type TimerStatus = 'stopped' | 'running' | 'paused' | 'complete';

export interface TimerState {
  status: TimerStatus;
  remainingMs: number;
  totalMs: number;
  mode: 'focus' | 'break';
}

export interface PopoverApi {
  toggle: () => Promise<void>;
  notifyHideComplete: () => Promise<void>;
  onWillShow: (listener: () => void) => Unsubscribe;
  onWillHide: (listener: () => void) => Unsubscribe;
}

export interface TimerApi {
  start: () => Promise<void>;
  pause: () => Promise<void>;
  reset: () => Promise<void>;
  onState: (listener: (state: TimerState) => void) => Unsubscribe;
  onComplete: (listener: () => void) => Unsubscribe;
}

export interface RendererAppApi {
  popover: PopoverApi;
  timer: TimerApi;
}
