# Frog Timer Development Roadmap

Source hierarchy:

1. `docs/reference/reverse-engineering.md` (master specification)
2. `docs/reference/01-product.md` through `docs/reference/09-development-rules.md`

Roadmap goals:

- Deliver behavior parity in small increments.
- Keep each phase independently buildable and testable.
- Enforce maintainability, security, and animation fidelity.

Global phase gate (applies to every phase):

- `npm run lint` passes.
- `npm run build` passes.
- No placeholder code.
- No TODO markers.

## Phase 1 - Foundation and Runtime Baseline

### Goal

Establish stable Electron + React baseline wiring with one tray entry point and one hidden popover window lifecycle controlled by main process.

### Files likely to change

- `electron/main.ts`
- `electron/preload.ts`
- `src/main.tsx`
- `src/App.tsx`
- `vite.config.ts`
- `tsconfig.electron.json`

### Dependencies

- None (starting phase).

### Acceptance criteria

- App starts without runtime errors.
- Tray icon is created and visible.
- Popover window exists, is frameless/transparent/always-on-top/skip-taskbar, and remains hidden until toggle.
- Toggle action from tray click shows and hides the popover window.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 2 - Popover Positioning and Dismissal Semantics

### Goal

Implement platform-correct popover positioning and close behaviors that mirror reference lifecycle semantics.

### Files likely to change

- `electron/main.ts`
- `electron/preload.ts`
- `src/App.tsx`
- `src/electron-api.d.ts`

### Dependencies

- Phase 1 complete.

### Acceptance criteria

- Popover positions from live `tray.getBounds()` each open.
- Dismissal works on re-click and on window blur (click-away equivalent).
- Popover reopens quickly without recreate/destroy behavior.
- Manual check covers tray overflow and multi-display positioning sanity.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 3 - Typed IPC Contract Skeleton

### Goal

Introduce secure, typed IPC boundaries for popover lifecycle events and future timer state synchronization.

### Files likely to change

- `electron/main.ts`
- `electron/preload.ts`
- `src/electron-api.d.ts`
- `src/App.tsx`
- `src/ipc/channels.ts` (new)

### Dependencies

- Phase 2 complete.

### Acceptance criteria

- Renderer accesses main-process actions only through preload-exposed typed API.
- No direct raw `ipcRenderer` usage in renderer components.
- Popover show/hide event signaling path is functional.
- IPC channel names are centralized.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 4 - Authoritative Timer State in Main Process

### Goal

Implement timer state machine in main process and renderer subscription flow without coupling to character animation logic.

### Files likely to change

- `electron/main.ts`
- `electron/preload.ts`
- `src/electron-api.d.ts`
- `src/App.tsx`
- `src/timer/timerStore.ts` (new)
- `src/timer/useTimerState.ts` (new)

### Dependencies

- Phase 3 complete.

### Acceptance criteria

- Timer supports stopped/running/paused/complete states.
- Timer state persists across popover hide/show cycles.
- Renderer controls call typed IPC start/pause/reset actions.
- Renderer receives state updates at second-level cadence.
- Build and lint pass.

### Estimated complexity

Large

## Phase 5 - Popover UI Frame and Timer Controls

### Goal

Create stable popover layout structure and visible timer controls/readout with open/close transitions matching motion constraints.

### Files likely to change

- `src/App.tsx`
- `src/main.tsx`
- `src/styles/popover.css` (new)
- `src/components/PopoverFrame.tsx` (new)
- `src/components/timer/TimerDisplay.tsx` (new)
- `src/components/timer/TimerControls.tsx` (new)

### Dependencies

- Phase 4 complete.

### Acceptance criteria

- Popover uses scale+fade open and close transitions within reference duration ranges.
- Timer display updates reflect main-process timer state.
- Controls invoke start/pause/reset and update UI correctly.
- Layout remains usable at common Windows DPI scales.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 6 - Character Base Rig and Blink Loop

### Goal

Implement character rendering structure and synchronized blink behavior at popover scale, then validate optional tray-scale reuse.

### Files likely to change

- `src/components/character/Character.tsx` (new)
- `src/components/character/Eyes.tsx` (new)
- `src/components/character/Mouth.tsx` (new)
- `src/components/character/useBlinkLoop.ts` (new)
- `src/assets/character/*` (new assets)
- `src/App.tsx`

### Dependencies

- Phase 5 complete.

### Acceptance criteria

- Character renders with separated eye/mouth parts suitable for independent transforms.
- Blink is synchronized and within reference timing envelope.
- Blink cadence is non-mechanical (jittered interval range).
- Blink loop pauses appropriately when popover is hidden.
- Build and lint pass.

### Estimated complexity

Large

## Phase 7 - Eye Tracking and Cursor Reactivity

### Goal

Add smooth clamped pupil tracking relative to popover-local cursor coordinates.

### Files likely to change

- `src/components/character/Eyes.tsx`
- `src/components/character/useCursorTrack.ts` (new)
- `src/components/character/Character.tsx`
- `src/App.tsx`

### Dependencies

- Phase 6 complete.

### Acceptance criteria

- Pupil movement tracks cursor with damped follow, not instant snap.
- Pupil offsets are clamped within eye bounds.
- Eye-tracking loop is active only while popover is visible.
- CPU usage remains stable while interacting.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 8 - Tongue Cycle and Optional Timer-Event Reaction

### Goal

Implement expressive tongue extend/retract cycle with mouth coupling and optional event trigger wiring from timer completion.

### Files likely to change

- `src/components/character/Mouth.tsx`
- `src/components/character/useTongueLoop.ts` (new)
- `src/components/character/Character.tsx`
- `src/timer/useTimerState.ts`
- `electron/main.ts`
- `electron/preload.ts`

### Dependencies

- Phase 7 complete.

### Acceptance criteria

- Tongue cycle follows extend/retract timing envelope and spring-like feel from reference.
- Mouth open/close coupling aligns with tongue phases.
- Idle-loop trigger works while preserving timer correctness separation.
- Optional timer-complete reaction path is event-driven, not render-state polling.
- Build and lint pass.

### Estimated complexity

Large

## Phase 9 - Windows Hardening and Tray UX Completion

### Goal

Finalize Windows-specific behavior: tray context menu quit path, overflow robustness, DPI positioning reliability, and startup integration.

### Files likely to change

- `electron/main.ts`
- `src/electron-api.d.ts`
- `electron/preload.ts`
- `package.json`
- `build/*` (if installer metadata changes are needed)

### Dependencies

- Phase 8 complete.

### Acceptance criteria

- Tray context menu includes explicit quit action.
- Positioning remains correct across mixed-DPI and multi-monitor configurations.
- Behavior remains stable when tray icon is in overflow flyout.
- Startup integration behavior is validated on Windows.
- Build and lint pass.

### Estimated complexity

Medium

## Phase 10 - Performance, Packaging, and Release Readiness

### Goal

Perform final smoothness/performance pass and confirm distributable packaging pipeline.

### Files likely to change

- `src/components/character/*`
- `src/components/PopoverFrame.tsx`
- `electron/main.ts`
- `package.json`
- `docs/reference/08-quality.md` (only if validated constraints require documentation updates)

### Dependencies

- Phase 9 complete.

### Acceptance criteria

- Hidden popover does not consume unnecessary animation-loop CPU.
- Popover animation remains smooth under normal desktop load.
- Timer IPC frequency remains constrained to practical cadence.
- `npm run dist` succeeds and produces Windows installer artifacts.
- Build and lint pass.

### Estimated complexity

Medium

## Testability Notes Per Phase

- Each phase introduces a user-observable behavior or contract that can be manually verified in a running app session.
- Buildability is enforced by mandatory lint/build gates in every phase.
- Behavior fidelity checks should reference:
  - `docs/reference/03-motion.md`
  - `docs/reference/04-state-machine.md`
  - `docs/reference/08-quality.md`
