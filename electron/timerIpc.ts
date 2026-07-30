import { ipcMain, type BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../src/ipc/channels';
import { globalTimerStore } from './timerStore';

export function registerTimerIpc(getWindow: () => BrowserWindow | null): void {
  ipcMain.handle(IPC_CHANNELS.timer.start, () => {
    globalTimerStore.start();
  });

  ipcMain.handle(IPC_CHANNELS.timer.pause, () => {
    globalTimerStore.pause();
  });

  ipcMain.handle(IPC_CHANNELS.timer.reset, () => {
    globalTimerStore.reset();
  });

  globalTimerStore.subscribe((state) => {
    const window = getWindow();
    if (window && !window.isDestroyed()) {
      window.webContents.send(IPC_CHANNELS.timer.state, state);
    }
  });

  globalTimerStore.onComplete(() => {
    const window = getWindow();
    if (window && !window.isDestroyed()) {
      window.webContents.send(IPC_CHANNELS.timer.complete);
    }
  });
}
