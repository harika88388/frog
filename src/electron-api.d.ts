import type { AppApi } from '../electron/preload';

declare global {
  interface Window {
    appApi: AppApi;
  }
}

export {};
