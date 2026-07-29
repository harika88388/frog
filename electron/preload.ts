import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../src/ipc/channels';
import type { RendererAppApi } from '../src/ipc/contracts';

const api: RendererAppApi = {
  popover: {
    toggle: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.popover.toggle),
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
};

contextBridge.exposeInMainWorld('appApi', api);

export type AppApi = RendererAppApi;
