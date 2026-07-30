# Frog Timer State Machine Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document defines discrete states, transitions, and lifecycle semantics.

## Top-Level UI State Machine

```text
[TrayIdle]
   | hover
   v
[TrayHover] --(mouse leave)--> [TrayIdle]
   | click
   v
[PopoverOpening] --(open animation complete)--> [PopoverOpen]
   |
   v
[PopoverOpen]
   | click outside / click icon again / Esc
   v
[PopoverClosing] --(close animation complete)--> [TrayIdle]
```

Notes:

- `Esc` dismissal is probable behavior by native-popover convention but not directly observed in the 6s clip.
- Single-popover invariant: no stacked/duplicate instances.

## Character State Machine (Active with Popover Open)

```text
[CharacterIdle] --(blink timer fires)--> [CharacterBlinking] --> [CharacterIdle]
[CharacterIdle] --(idle-loop timer OR timer event)--> [CharacterTongueOut] --> [CharacterTongueRetract] --> [CharacterIdle]
[CharacterIdle] --(cursor moves)--> [CharacterIdle + EyesTrackingCursor]
```

Concurrency model:

- Eye tracking is concurrent/reactive overlay, not a mutually exclusive primary state.
- Blink loop and tongue loop are independent clocks.

## Timer State Machine (Inferred)

⚠️ Timer internals are inferred due limited legibility in source frames.

```text
[TimerStopped] --(user starts)--> [TimerRunning] --(user pauses)--> [TimerPaused] --(resume)--> [TimerRunning]
[TimerRunning] --(reaches 0)--> [TimerComplete] --(notification / character reaction)--> [TimerStopped]
```

Architectural constraints:

- Timer authority should live in main process.
- Popover visibility transitions must not reset timer state.
- Character may subscribe to `TimerComplete` as optional reaction trigger.

IPC channel mapping for these transitions is in [07-ipc.md](07-ipc.md).

## Popover Lifecycle Semantics

Anchor and transition behavior:

- Anchored to tray/status icon frame.
- Open: ~0.85-0.9 scale -> 1.0 plus opacity 0->1.
- Close: reverse to ~0.85-0.9 and opacity 1->0.

Dismissal triggers:

- Click outside bounds.
- Re-click icon (toggle close).
- ⚠️ Likely Esc and focus-loss behavior by platform convention.

Persistence assumptions:

- ⚠️ Timer state persists while popover hidden.
- Popover is view layer over persistent app state.

## Input/Event to Transition Mapping

| Event | Transition |
|---|---|
| Mouse enters icon | `TrayIdle` -> `TrayHover` |
| Mouse leaves icon | `TrayHover` -> `TrayIdle` |
| Tray icon click while closed | `TrayIdle`/`TrayHover` -> `PopoverOpening` |
| Open transition end | `PopoverOpening` -> `PopoverOpen` |
| Click outside while open | `PopoverOpen` -> `PopoverClosing` |
| Tray icon click while open | `PopoverOpen` -> `PopoverClosing` |
| Close transition end | `PopoverClosing` -> `TrayIdle` |
| Blink timer | `CharacterIdle` -> `CharacterBlinking` -> `CharacterIdle` |
| Tongue trigger | `CharacterIdle` -> `CharacterTongueOut` -> `CharacterTongueRetract` -> `CharacterIdle` |
| Cursor movement in popover | activates `EyesTrackingCursor` concurrent behavior |
| Timer reaches terminal condition | `TimerRunning` -> `TimerComplete` (inferred) |

## Coordination Rule Between UI and Timer Machines

- UI machine controls visibility and interaction envelope.
- Timer machine controls countdown correctness and persistence.
- Character machine is visual/reactive and must not own timer correctness.

Component decomposition that enforces this boundary is in [05-components.md](05-components.md).
