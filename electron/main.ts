import { app, BrowserWindow, ipcMain, Menu, nativeImage, screen, Tray } from 'electron';
import path from 'node:path';
import { IPC_CHANNELS } from '../src/ipc/channels';
import { registerTimerIpc } from './timerIpc';

process.env.APP_ROOT = path.join(__dirname, '..');

export const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');
const PRELOAD_PATH = path.join(__dirname, 'preload.js');

// Configuration constants
const POPOVER_WIDTH = 360;
const POPOVER_HEIGHT = 420;
const WORK_AREA_MARGIN_PX = 8;
const HIDE_ANIMATION_TIMEOUT_MS = 220;
const TRAY_ICON_SIZE_PX = 16;

let tray: Tray | null = null;
let popoverWindow: BrowserWindow | null = null;
let isQuitting = false;
let hideTimeout: NodeJS.Timeout | null = null;

/**
 * Programmatically generates a 16x16 raw RGBA buffer for the system tray icon,
 * ensuring high visibility and crisp rendering on Windows taskbars.
 */
function createTrayImage(): Electron.NativeImage {
  const width = TRAY_ICON_SIZE_PX;
  const height = TRAY_ICON_SIZE_PX;
  const buffer = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const dx = x - 7.5;
      const dy = y - 7.5;
      const distSq = dx * dx + dy * dy;

      if (distSq <= 49) {
        // Frog face background (Lavender #8B5CF6)
        let r = 139;
        let g = 92;
        let b = 246;
        const a = 255;

        // Left eye sclera (x: 4-5, y: 4-5)
        if ((x === 4 || x === 5) && (y === 4 || y === 5)) {
          r = 255;
          g = 255;
          b = 255;
        }
        // Right eye sclera (x: 9-10, y: 4-5)
        if ((x === 9 || x === 10) && (y === 4 || y === 5)) {
          r = 255;
          g = 255;
          b = 255;
        }
        // Left pupil (x: 5, y: 5)
        if (x === 5 && y === 5) {
          r = 30;
          g = 27;
          b = 75;
        }
        // Right pupil (x: 10, y: 5)
        if (x === 10 && y === 5) {
          r = 30;
          g = 27;
          b = 75;
        }
        // Smile curve (y: 10, x: 5..10)
        if (y === 10 && x >= 5 && x <= 10) {
          r = 30;
          g = 27;
          b = 75;
        }

        buffer[idx] = r;
        buffer[idx + 1] = g;
        buffer[idx + 2] = b;
        buffer[idx + 3] = a;
      } else {
        // Transparent outside of circle
        buffer[idx] = 0;
        buffer[idx + 1] = 0;
        buffer[idx + 2] = 0;
        buffer[idx + 3] = 0;
      }
    }
  }

  return nativeImage.createFromBuffer(buffer, { width, height });
}

/**
 * Calculates window position relative to tray bounds, opening upward
 * on Windows and clamped to nearest display work area.
 */
function computePopoverPosition(): { x: number; y: number } {
  if (!tray) {
    return { x: 100, y: 100 };
  }

  const trayBounds = tray.getBounds();
  const currentDisplay = screen.getDisplayNearestPoint({ x: trayBounds.x, y: trayBounds.y });
  const { workArea } = currentDisplay;

  let x = Math.round(trayBounds.x + trayBounds.width / 2 - POPOVER_WIDTH / 2);
  let y = Math.round(trayBounds.y - POPOVER_HEIGHT - WORK_AREA_MARGIN_PX);

  // Clamping to stay within visible work area
  if (x < workArea.x) {
    x = workArea.x + WORK_AREA_MARGIN_PX;
  } else if (x + POPOVER_WIDTH > workArea.x + workArea.width) {
    x = workArea.x + workArea.width - POPOVER_WIDTH - WORK_AREA_MARGIN_PX;
  }

  if (y < workArea.y) {
    y = trayBounds.y + trayBounds.height + WORK_AREA_MARGIN_PX;
  } else if (y + POPOVER_HEIGHT > workArea.y + workArea.height) {
    y = workArea.y + workArea.height - POPOVER_HEIGHT - WORK_AREA_MARGIN_PX;
  }

  return { x, y };
}

function createPopoverWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: POPOVER_WIDTH,
    height: POPOVER_HEIGHT,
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
      hidePopoverWindow();
    }
  });

  window.on('blur', () => {
    if (!isQuitting && window.isVisible()) {
      hidePopoverWindow();
    }
  });

  return window;
}

function showPopoverWindow(): void {
  if (!popoverWindow) {
    return;
  }

  if (hideTimeout) {
    clearTimeout(hideTimeout);
    hideTimeout = null;
  }

  const { x, y } = computePopoverPosition();
  popoverWindow.setPosition(x, y, false);
  popoverWindow.webContents.send(IPC_CHANNELS.popover.willShow);
  popoverWindow.show();
  popoverWindow.focus();
}

function hidePopoverWindow(): void {
  if (!popoverWindow || !popoverWindow.isVisible()) {
    return;
  }

  popoverWindow.webContents.send(IPC_CHANNELS.popover.willHide);

  if (hideTimeout) {
    clearTimeout(hideTimeout);
  }

  // Allow CSS transition to finish before hiding BrowserWindow
  hideTimeout = setTimeout(() => {
    if (popoverWindow && !popoverWindow.isDestroyed()) {
      popoverWindow.hide();
    }
    hideTimeout = null;
  }, HIDE_ANIMATION_TIMEOUT_MS);
}

function togglePopoverWindow(): void {
  if (!popoverWindow) {
    return;
  }

  if (popoverWindow.isVisible()) {
    hidePopoverWindow();
  } else {
    showPopoverWindow();
  }
}

function assertPopoverSender(senderId: number): void {
  if (!popoverWindow || popoverWindow.webContents.id !== senderId) {
    throw new Error('Blocked IPC request from an unknown renderer.');
  }
}

function createTray(): Tray {
  const createdTray = new Tray(createTrayImage());
  createdTray.setToolTip('Frog Timer');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Frog Timer',
      click: () => showPopoverWindow(),
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  createdTray.on('click', togglePopoverWindow);
  createdTray.on('right-click', () => {
    createdTray.popUpContextMenu(contextMenu);
  });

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

  await new Promise((res) => setTimeout(res, 300));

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
  registerTimerIpc(() => popoverWindow);

  // Auto-show popover window on initial launch for immediate feedback
  showPopoverWindow();

  ipcMain.handle(IPC_CHANNELS.popover.toggle, (event) => {
    assertPopoverSender(event.sender.id);
    togglePopoverWindow();
  });

  ipcMain.handle(IPC_CHANNELS.popover.hideComplete, (event) => {
    assertPopoverSender(event.sender.id);
    if (popoverWindow && popoverWindow.isVisible()) {
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }
      popoverWindow.hide();
    }
  });

  if (process.env.FROG_TIMER_SMOKE_TEST === '1') {
    void runSmokeChecks()
      .then(() => {
        app.quit();
      })
      .catch((error: unknown) => {
        console.error('Smoke checks failed.', error);
        process.exitCode = 1;
        app.quit();
      });
  }
});
