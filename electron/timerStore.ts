import type { TimerState } from '../src/ipc/contracts';

export type StateChangeListener = (state: TimerState) => void;
export type CompletionListener = () => void;

const DEFAULT_FOCUS_MS = 25 * 60 * 1000;
const TICK_INTERVAL_MS = 1000;

export class TimerStore {
  private status: TimerState['status'] = 'stopped';
  private remainingMs: number = DEFAULT_FOCUS_MS;
  private totalMs: number = DEFAULT_FOCUS_MS;
  private mode: TimerState['mode'] = 'focus';
  private intervalId: NodeJS.Timeout | null = null;

  private stateListeners: Set<StateChangeListener> = new Set();
  private completionListeners: Set<CompletionListener> = new Set();

  public getState(): TimerState {
    return {
      status: this.status,
      remainingMs: this.remainingMs,
      totalMs: this.totalMs,
      mode: this.mode,
    };
  }

  public start(): void {
    if (this.status === 'running') {
      return;
    }

    if (this.status === 'complete' || this.remainingMs <= 0) {
      this.remainingMs = this.totalMs;
    }

    this.status = 'running';
    this.notifyState();

    if (!this.intervalId) {
      this.intervalId = setInterval(() => {
        this.tick();
      }, TICK_INTERVAL_MS);
    }
  }

  public pause(): void {
    if (this.status !== 'running') {
      return;
    }

    this.status = 'paused';
    this.stopTicker();
    this.notifyState();
  }

  public reset(): void {
    this.stopTicker();
    this.status = 'stopped';
    this.remainingMs = this.totalMs;
    this.notifyState();
  }

  public subscribe(listener: StateChangeListener): () => void {
    this.stateListeners.add(listener);
    listener(this.getState());
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public onComplete(listener: CompletionListener): () => void {
    this.completionListeners.add(listener);
    return () => {
      this.completionListeners.delete(listener);
    };
  }

  private tick(): void {
    if (this.status !== 'running') {
      return;
    }

    if (this.remainingMs <= TICK_INTERVAL_MS) {
      this.remainingMs = 0;
      this.status = 'complete';
      this.stopTicker();
      this.notifyState();
      this.notifyCompletion();
    } else {
      this.remainingMs -= TICK_INTERVAL_MS;
      this.notifyState();
    }
  }

  private stopTicker(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private notifyState(): void {
    const currentState = this.getState();
    for (const listener of this.stateListeners) {
      listener(currentState);
    }
  }

  private notifyCompletion(): void {
    for (const listener of this.completionListeners) {
      listener();
    }
  }
}

export const globalTimerStore = new TimerStore();
