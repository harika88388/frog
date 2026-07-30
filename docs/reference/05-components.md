# Frog Timer Component Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document defines renderer-level component boundaries and responsibilities.

## Renderer Composition

```text
<App>
  <TrayIconView>
    <Character scale="sm" mode="idle-only" />

  <PopoverView>
    <PopoverFrame>
      <Character scale="lg" mode="interactive" />
        <CharacterFace>
          <Eyes trackTarget={cursorPos} blinkState={blinkState} />
          <Mouth tongueState={tongueState} />
      <TimerDisplay value={timerState} />
      <TimerControls onStart onPause onReset />
```

## Core Separation Rules

### Character purity

- `<Character>` is presentational and prop-driven.
- No direct IPC, no direct timer ownership, no window lifecycle ownership.
- Reused across small tray-scale and large popover-scale contexts.

### Subcomponent independence

- `<Eyes>` and `<Mouth>` are split to preserve independent animation clocks.
- Blink cadence, pupil-follow updates, and tongue cycle triggers should not be coupled into a single re-render rhythm.

### Timer presentation vs timer authority

- `<TimerDisplay>` and `<TimerControls>` are view/control surfaces only.
- Countdown authority must not live in renderer-local state.
- Renderer subscribes to authoritative state from main via hook abstraction.

### Popover frame isolation

- `<PopoverFrame>` owns only open/close visual transition (scale/fade).
- It must not own character behavior logic.
- This preserves independent tuning between utility chrome motion and mascot motion.

Motion partition rationale is in [03-motion.md](03-motion.md).

## Suggested Hook Boundaries

- `useTimerState()`:
  - Wraps channel subscription and timer state exposure to display components.
  - Provides stable state updates from `timer:state` pushes.
- `useBlinkLoop()`:
  - Local randomized blink scheduler.
  - Returns blink state phases for `<Eyes>`.
- `useCursorTrack()`:
  - Local pointer-to-eye-target mapping and smoothed/clamped offset state.
- `useTongueLoop()`:
  - Local idle-loop trigger path and optional external trigger integration.

IPC details for timer interactions are in [07-ipc.md](07-ipc.md).

## Cross-Surface Reuse Strategy

Two renderer targets may exist depending on tray adaptation choice:

1. Popover renderer target (required).
2. Optional tray-icon mini-renderer target (only for shadow-window tray strategy).

Shared implementation options:

- Keep a shared character module under a shared folder.
- Apply mode/scale props for behavior gating (idle-only vs interactive).
- Keep motion token constants in shared module to avoid drift.

Overall architecture and tray strategy decisions are in [02-architecture.md](02-architecture.md).
