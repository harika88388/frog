# Frog Timer Project

## Goal

Windows/Electron port of the macOS menu bar frog timer pet app, delivering high visual fidelity, mascot reactivity, authoritative main-process focus timer, and native system tray presence.

## Current Status

Production Release Ready (v1.0.0).

## Completed

- **Phase 1**: Baseline Electron + React setup with Vite bundler.
- **Phase 2**: Windows system tray integration with `tray.getBounds()` positioning, `blur` auto-dismissal, and right-click context menu.
- **Phase 3**: Strongly-typed contextBridge IPC contract (`popover:*`, `timer:*`) with transition handshake.
- **Phase 4**: Authoritative main-process timer state machine (`timerStore.ts`, `timerIpc.ts`) with 1Hz tick cadence.
- **Phase 5**: Popover UI frame with scale+fade CSS transitions, directional beak pointer, timer readout, and control buttons.
- **Phase 6**: High-DPI SVG mascot rig (`Character`, `Eyes`, `Mouth`) with synchronized randomized blinking.
- **Phase 7**: Damped pupil cursor tracking clamped to sclera bounds.
- **Phase 8**: Multi-phase elastic tongue flick cycle triggered by idle scheduler or focus session completion.
- **Phase 9 & 10**: Quality hardening, strict TypeScript compilation across all targets, ESLint, and electron-builder NSIS packaging.

## Broken

None.

## Missing

None.

## Expected Behavior

- Clicking tray icon toggles popover visibility with scale+fade animation anchored near system tray.
- Clicking outside popover or losing focus hides popover automatically.
- Timer countdown persists seamlessly across popover hide/show cycles.
- Frog eyes track mouse pointer within popover bounds with damped interpolation.
- Frog blinks naturally at jittered intervals and flicks tongue on timer completion.

## Architecture Rules

- Single source of truth for timer state lives in main process (`timerStore.ts`).
- Renderer interacts with main process strictly through typed `window.appApi` (preload `contextBridge`).
- All animation loops pause when popover window is hidden to ensure low CPU usage.