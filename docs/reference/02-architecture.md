# Frog Timer Architecture Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document covers platform architecture, runtime surfaces, process boundaries, and Windows-specific adaptation constraints.

## Architectural Shape (Recommended)

Electron main process + two renderer surfaces + shared animation/state contracts.

### Surface A: Tray-facing visual presence

- Purpose: small always-present icon behavior.
- Constraint: Windows tray icon is static bitmap-based at OS shell level.
- Result: choose one of:
  1. Frame-swap tray image strategy (`Tray.setImage()` sequence).
  2. Static tray branding icon and reserve expressive animation for popover (recommended adaptation).

Tray adaptation specifics are in "Windows-Specific Adaptations" below.

### Surface B: Popover window renderer

- Frameless, transparent, always-on-top BrowserWindow.
- Shown/hidden on tray click.
- Positioned from current tray bounds each open.
- Must be kept alive (hide/show), not recreated per toggle.

## Ownership Model

Main process owns:

- Tray icon lifecycle.
- Click-away and blur dismissal handling.
- Popover positioning math from tray bounds.
- Authoritative timer state and tick progression.
- OS integration (autostart, notifications, persistence plumbing).

Renderer owns:

- Character rendering and animation logic.
- Popover open/close visual transition orchestration.
- Eye tracking, blink loop, tongue loop visual mechanics.
- Presentation of timer state and controls bound to IPC.

Architectural invariant:

- Timer state is authoritative in main process and persists independently of popover visibility.
- Character state machine is decoupled from timer machine; timer events can optionally trigger character reactions.

State-machine formalization is in [04-state-machine.md](04-state-machine.md).

## Electron Runtime Implementation Details

- Use Electron `Tray` as system-tray analog to macOS `NSStatusItem`.
- Popover BrowserWindow config baseline:
  - `frame: false`
  - `transparent: true`
  - `resizable: false`
  - `skipTaskbar: true`
  - `alwaysOnTop: true`
- Show/hide strategy:
  - Keep renderer loaded once.
  - Use `win.show()` / `win.hide()`.
  - Avoid create/destroy on each toggle.
- Dismissal on Windows:
  - Use BrowserWindow `blur` as click-away proxy.
  - Hide popover on blur.
- Character art model:
  - SVG with transform-driven animation (pupil offsets, tongue path transforms) for DPI crispness.
- Animation implementation split:
  - Popover transition: CSS transform/opacity transitions.
  - Character expressiveness: spring/lerp via lightweight JS animation control.

Animation partitioning rationale is documented in [03-motion.md](03-motion.md) and [06-animation.md](06-animation.md).

## Canonical Project Structure

```text
/src
  /main
    index.ts                 // app lifecycle, tray creation, window management
    tray.ts                  // Tray instance, icon asset selection/animation driver
    popoverWindow.ts         // BrowserWindow creation, positioning-from-tray-bounds, show/hide + blur-to-dismiss
    timer/
      timerStore.ts          // authoritative timer state machine (Stopped/Running/Paused/Complete)
      timerIpc.ts            // registers timer:* ipcMain handlers, broadcasts timer:state
    ipc/
      channels.ts            // shared channel name constants (imported by preload too)
    settings/
      settingsStore.ts
    windows-adapters/
      trayAnimation.ts       // frame-swap driver OR shadow-window driver for animated tray icon
  /preload
    popoverPreload.ts        // contextBridge-exposed typed API for popover renderer
    trayIconPreload.ts       // only if shadow-window tray approach is selected
  /renderer
    /popover
      index.tsx
      App.tsx
      PopoverFrame.tsx
      /character
        Character.tsx
        Eyes.tsx
        Mouth.tsx
        useBlinkLoop.ts
        useCursorTrack.ts
        useTongueLoop.ts
      /timer
        TimerDisplay.tsx
        TimerControls.tsx
        useTimerState.ts     // wraps renderer subscription to timer:state
    /tray-icon               // only if shadow-window approach chosen
      index.tsx
      TrayIconView.tsx
    /shared
      Character.tsx          // optional shared character implementation
      animation-tokens.ts    // durations/easings single source of truth
  /assets
    /character
      idle.svg / eyes.svg / mouth.svg / tongue.svg
    /tray-icon-frames
      ...                    // pre-rendered sequence if frame-swap tray strategy is chosen
/build
  electron-builder config, icon.ico, installer assets
```

## Rendering Pipeline (Operational Sequence)

1. Main boot: create Tray with static default icon; create hidden popover BrowserWindow.
2. Tray click: query tray bounds, compute popover bounds, set position, show window, emit `popover:willShow`.
3. Renderer transition-in: apply open class for scale+fade transition (`transform`/`opacity` only).
4. Open-state interaction: run local animation loops (blink, pupil follow, tongue) and timer display updates from IPC.
5. Dismiss sequence: main receives blur -> emit `popover:willHide` -> renderer plays close transition -> main hides window after transition duration or explicit ack.
6. Tray icon visual loop (if frame-swap): managed separately in main and independent from popover visibility.

Process-channel specifics are in [07-ipc.md](07-ipc.md).

## Windows-Specific Adaptations

### Menu bar vs notification area

- macOS menu bar is persistent and visible.
- Windows tray can be cramped, hidden behind overflow chevron, and location context differs.
- Required behavior:
  - Re-query `tray.getBounds()` at each click.
  - Handle overflow-flyout anchoring case.

### Hover highlight parity

- macOS has native status-item hover pill.
- Windows tray has no equivalent.
- Practical adaptation:
  - Accept no hover highlight as idiomatic Windows behavior.
  - Custom hover bitmap swap is possible but non-trivial and often not worth complexity.

### Animated icon parity gap

- Tray icon in Windows shell is static-image-based.
- Viable options:
  1. Frame-swap pre-rendered icon sequence via `tray.setImage()`.
  2. Keep tray icon static and place personality animation in popover only (recommended).

### NSPopover parity gap

- No native anchored popover primitive on Windows.
- Must recreate with transparent BrowserWindow:
  - Manual position anchoring from tray bounds.
  - Manual arrow/beak in renderer (CSS/SVG).
  - Manual click-away via blur.

### Spatial convention change

- Source app opens downward from top menu bar icon.
- Windows tray is bottom-right; popover should open upward from tray icon.

### Taskbar/Alt-Tab behavior

- Ensure no main app window.
- Use `skipTaskbar: true` on popover window to mimic accessory-style presence.

### Mixed-DPI/monitor complexity

- Use display-aware bounds (`screen.getDisplayNearestPoint()` and DPI-aware coordinates).
- Avoid fixed-pixel assumptions.

### Login item behavior

- Use `app.setLoginItemSettings()` for startup integration.
- Validate behavior specifically on Windows.

### Quit affordance

- Provide explicit tray context-menu Quit action for Windows conventions.
- Source video does not show right-click menu, but category conventions strongly support it.

## Cross-Document Links

- Motion and timing vocabulary: [03-motion.md](03-motion.md)
- State transitions and lifecycle semantics: [04-state-machine.md](04-state-machine.md)
- Renderer component decomposition: [05-components.md](05-components.md)
- IPC contract details: [07-ipc.md](07-ipc.md)
- Performance and validation concerns: [08-quality.md](08-quality.md)
