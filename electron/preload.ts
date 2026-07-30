import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../src/ipc/channels';
import type { RendererAppApi, TimerState } from '../src/ipc/contracts';

const api: RendererAppApi = {
  popover: {
    toggle: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.popover.toggle),
    notifyHideComplete: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.popover.hideComplete),
    onWillShow: (listener: () => void): (() => void) => {
      const wrappedListener = (): void => listener();
      ipcRenderer.on(IPC_CHANNELS.popover.willShow, wrappedListener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.popover.willShow, wrappedListener);
    },
    onWillHide: (listener: () => void): (() => void) => {
      const wrappedListener = (): void => listener();
      ipcRenderer.on(IPC_CHANNELS.popover.willHide, wrappedListener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.popover.willHide, wrappedListener);
    },
  },
  timer: {
    start: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.timer.start),
    pause: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.timer.pause),
    reset: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.timer.reset),
    onState: (listener: (state: TimerState) => void): (() => void) => {
      const wrappedListener = (_event: unknown, state: TimerState): void => listener(state);
      ipcRenderer.on(IPC_CHANNELS.timer.state, wrappedListener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.timer.state, wrappedListener);
    },
    onComplete: (listener: () => void): (() => void) => {
      const wrappedListener = (): void => listener();
      ipcRenderer.on(IPC_CHANNELS.timer.complete, wrappedListener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.timer.complete, wrappedListener);
    },
  },
};

contextBridge.exposeInMainWorld('appApi', api);

export type AppApi = RendererAppApi;
