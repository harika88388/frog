import { contextBridge } from 'electron';

/**
 * Foundation-only preload bridge. Feature-specific channels (timer, popover,
 * settings, etc.) are intentionally not implemented here yet — see the
 * reverse-engineering spec §16 for the planned IPC surface.
 */
const api = {
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
};

contextBridge.exposeInMainWorld('appApi', api);

export type AppApi = typeof api;
