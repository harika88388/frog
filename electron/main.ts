import { app, BrowserWindow, Tray, nativeImage } from 'electron';
import path from 'node:path';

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
    popoverWindow.hide();
    return;
  }

  popoverWindow.show();
  popoverWindow.focus();
}

function createTray(): Tray {
  const createdTray = new Tray(createTrayImage());
  createdTray.setToolTip('Frog Timer');
  createdTray.on('click', togglePopoverWindow);
  return createdTray;
}

function runSmokeChecks(): void {
  if (!tray) {
    throw new Error('Tray was not created.');
  }

  if (!popoverWindow) {
    throw new Error('Popover window was not created.');
  }

  togglePopoverWindow();

  if (!popoverWindow.isVisible()) {
    throw new Error('Popover did not become visible after first toggle.');
  }

  togglePopoverWindow();

  if (popoverWindow.isVisible()) {
    throw new Error('Popover did not hide after second toggle.');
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

  if (process.env.FROG_TIMER_SMOKE_TEST === '1') {
    runSmokeChecks();
    app.quit();
  }
});
