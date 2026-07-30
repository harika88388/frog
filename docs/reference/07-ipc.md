# Frog Timer IPC Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document defines process-boundary channels and communication rules.

## IPC Security and Shape

- Use preload `contextBridge` API.
- Use typed channel contracts.
- Use `ipcMain.handle` + `ipcRenderer.invoke` for request/response commands.
- Use `webContents.send` / renderer listeners for push events.
- Do not expose raw `ipcRenderer` directly to renderer UI code.

## Channel Contract

### Popover visibility signaling

- `popover:willShow` (main -> renderer, one-way send)
  - Purpose: trigger open transition.
  - Renderer should begin scale/fade in when received.

- `popover:willHide` (main -> renderer, one-way send)
  - Purpose: trigger close transition.
  - Main should hide BrowserWindow only after transition completes.

- Optional ack:
  - `popover:hideComplete` (renderer -> main, one-way send)
  - Emitted after transitionend to avoid truncating close animation.
  - Alternative is fixed-duration timeout in main synchronized with CSS timing.

### Timer state and actions

- `timer:state` (main -> renderer, push)
  - Payload: `{ status, remainingMs, mode }`
  - Emission moments:
    - Every timer tick.
    - On state mutations.
    - On demand for initialization sync.

- `timer:start` (renderer -> main, invoke)
- `timer:pause` (renderer -> main, invoke)
- `timer:reset` (renderer -> main, invoke)
  - These mutate authoritative timer machine in main.
  - Main re-broadcasts resulting `timer:state`.

- `timer:complete` (main -> renderer, one-way send)
  - Discrete event for optional character reaction cue.
  - Prevents renderer from inferring completion only by diffing timer state.

### Settings persistence channels (category-standard, not directly observed)

- `settings:get` (renderer -> main, invoke)
- `settings:set` (renderer -> main, invoke)
  - Backed by app user-data storage.

## Non-IPC Local Animation Logic

No cross-process signaling required for:

- Blink loop scheduling.
- Eye-follow cursor smoothing.
- Tongue idle-loop trigger path.

Reason:

- These are purely renderer-local visual concerns.
- IPC traffic on animation cadence would introduce unnecessary latency/jitter and overhead.

## Main-Internal (Non-IPC) Events

- Tray click handling (`tray:click` conceptual event) is main-local.
- Main toggles popover, computes bounds from tray, and dispatches popover transition signals.

Window positioning and tray adaptation context is in [02-architecture.md](02-architecture.md).

## Synchronization Requirements

1. Main remains single source of truth for timer progression.
2. Renderer must initialize from pushed state rather than assuming defaults.
3. Visibility transitions must be synchronized so close animation is visible before hide.
4. Timer event signals may trigger character reactions but must not alter timer correctness.

Related state coordination rules are in [04-state-machine.md](04-state-machine.md).
