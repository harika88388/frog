import { app, BrowserWindow, ipcMain, nativeImage, Tray } from 'electron';
import path from 'node:path';
import { IPC_CHANNELS } from '../src/ipc/channels';

process.env.APP_ROOT = path.join(__dirname, '..');

export const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');
const PRELOAD_PATH = path.join(__dirname, 'preload.js');

let tray: Tray | null = null;
let popoverWindow: BrowserWindow | null = null;
let isQuitting = false;

function createTrayImage(): Electron.NativeImage {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="14" fill="#A78BFA" />
      <circle cx="11" cy="13" r="3.2" fill="#FFFFFF" />
      <circle cx="21" cy="13" r="3.2" fill="#FFFFFF" />
      <circle cx="11" cy="13" r="1.4" fill="#111827" />
      <circle cx="21" cy="13" r="1.4" fill="#111827" />
      <path d="M12 21.2c2.1 1.6 5.9 1.6 8 0" stroke="#111827" stroke-width="2" stroke-linecap="round" fill="none" />
    </svg>
  `.trim();

  const image = nativeImage.createFromDataURL(
    `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
  );

  return image.resize({ width: 16, height: 16 });
}

function createPopoverWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 420,
    height: 320,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (VITE_DEV_SERVER_URL) {
    void window.loadURL(VITE_DEV_SERVER_URL);
  } else {
    void window.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }

  window.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      window.hide();
    }
  });

  return window;
}

function togglePopoverWindow(): void {
  if (!popoverWindow) {
    return;
  }

  if (popoverWindow.isVisible()) {
    popoverWindow.webContents.send(IPC_CHANNELS.popover.willHide);
    popoverWindow.hide();
    return;
  }

  popoverWindow.webContents.send(IPC_CHANNELS.popover.willShow);
  popoverWindow.show();
  popoverWindow.focus();
}

function assertPopoverSender(senderId: number): void {
  if (!popoverWindow || popoverWindow.webContents.id !== senderId) {
    throw new Error('Blocked IPC request from an unknown renderer.');
  }
}

function createTray(): Tray {
  const createdTray = new Tray(createTrayImage());
  createdTray.setToolTip('Frog Timer');
  createdTray.on('click', togglePopoverWindow);
  return createdTray;
}

async function runSmokeChecks(): Promise<void> {
  if (!tray) {
    throw new Error('Tray was not created.');
  }

  if (!popoverWindow) {
    throw new Error('Popover window was not created.');
  }

  if (popoverWindow.webContents.isLoading()) {
    await new Promise<void>((resolve) => {
      popoverWindow?.webContents.once('did-finish-load', () => resolve());
    });
  }

  await popoverWindow.webContents.executeJavaScript(
    `
      (() => {
        const counters = { willShow: 0, willHide: 0 };
        const offShow = window.appApi.popover.onWillShow(() => {
          counters.willShow += 1;
        });
        const offHide = window.appApi.popover.onWillHide(() => {
          counters.willHide += 1;
        });
        window.__frogTimerIpcSmoke = { counters, cleanup: () => { offShow(); offHide(); } };
      })();
    `,
    true,
  );

  await popoverWindow.webContents.executeJavaScript('window.appApi.popover.toggle()', true);

  if (!popoverWindow.isVisible()) {
    throw new Error('Popover did not become visible after IPC toggle.');
  }

  await popoverWindow.webContents.executeJavaScript('window.appApi.popover.toggle()', true);

  if (popoverWindow.isVisible()) {
    throw new Error('Popover did not hide after second IPC toggle.');
  }

  const counters = (await popoverWindow.webContents.executeJavaScript(
    'window.__frogTimerIpcSmoke?.counters',
    true,
  )) as { willShow: number; willHide: number } | undefined;

  await popoverWindow.webContents.executeJavaScript(
    `
      (() => {
        window.__frogTimerIpcSmoke?.cleanup();
        delete window.__frogTimerIpcSmoke;
      })();
    `,
    true,
  );

  if (!counters || counters.willShow < 1 || counters.willHide < 1) {
    throw new Error('Popover lifecycle IPC events were not observed in renderer.');
  }
}

app.on('window-all-closed', () => {
  // Tray-resident app: do not quit when popover window is hidden/closed.
});

app.on('activate', () => {
  if (!popoverWindow) {
    popoverWindow = createPopoverWindow();
  }

  if (!tray) {
    tray = createTray();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

void app.whenReady().then(() => {
  popoverWindow = createPopoverWindow();
  tray = createTray();
  ipcMain.handle(IPC_CHANNELS.popover.toggle, (event) => {
    assertPopoverSender(event.sender.id);
    togglePopoverWindow();
  });

  if (process.env.FROG_TIMER_SMOKE_TEST === '1') {
    void runSmokeChecks()
      .then(() => {
        app.quit();
      })
      .catch((error: unknown) => {
        console.error('Smoke checks failed.', error);
        app.exitCode = 1;
        app.quit();
      });
  }
});
