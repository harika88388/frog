import type { RendererAppApi } from './ipc/contracts';

declare global {
  interface Window {
    appApi: RendererAppApi;
  }
}

export {};
