# Frog Timer Animation Mechanics Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document covers implementation-facing animation mechanics: triggers, loops, ownership, and constraints.

## Animation Behavior Details

### Blink

- Both eyes blink in sync.
- Closed phase is brief (~2-4 frames at 30fps, roughly 70-130ms total close/open sequence).
- Observed both in tray-scale and popover-scale character, implying global idle personality behavior.
- Interval should be randomized within range rather than fixed cadence to avoid mechanical feel.

### Eye Tracking

- Pupil/iris shifts inside eye whites; whole eye/head does not move.
- Offset is smoothed (damped/lerped), not direct snap to cursor.
- Offset must be clamped to bounded radius/ellipse per eye.
- Both eyes use parallel offset behavior (same target vector style).
- Tracking target is cursor position relative to popover window coordinates.
- No reliable evidence this matters for tiny tray icon representation.

### Tongue Cycle

- Trigger source uncertain (⚠️ idle-loop vs timer-driven cue).
- Extend phase:
  - Fast outward travel (~150-250ms).
  - Elastic/spring-like feel with slight overshoot.
- Retract phase:
  - Immediate follow-up (~150-250ms).
  - Ease-in return with slight squash/settle.
- Companion poses:
  - Mouth opens before/during extension.
  - Eyes may bias toward target point.
  - Mouth closes on full retract.
- Full expressive sequence window: ~500-700ms.

### Popover Transition

- Open:
  - Scale ~0.85-0.9 to 1.0.
  - Opacity 0 to 1.
  - Anchor tied to icon attachment point.
  - Ease-out, ~150-250ms.
- Close:
  - Reverse scale and opacity.
  - Ease-in, ~120-200ms.

Timing vocabulary source table is in [03-motion.md](03-motion.md).

## Animation Responsibility Matrix

| Concern | Owner | Mechanism |
|---|---|---|
| Popover open/close | `<PopoverFrame>` | CSS transitions/keyframes toggled by visibility state |
| Blink loop | `<Eyes>` | Local timer/rAF scheduling with randomized intervals |
| Pupil follow | `<Eyes>` | Mousemove + per-frame damped lerp + clamp |
| Tongue cycle | `<Mouth>` | Spring-like transform/path animation with extend/retract phases |
| Tray icon idle animation (if frame-swap strategy) | Main process + assets | Pre-rendered frame sequence and interval-driven `tray.setImage()` |
| Timer tick updates | Main process | 1Hz authoritative timer updates broadcast to renderer |

## Runtime Loop Rules

- Blink loop and tongue loop are independent local schedulers.
- Eye-follow loop is active only while popover is visible.
- All non-essential animation loops should pause when popover hides.
- Timer updates should not run at animation-frame frequencies.

Process-level coordination and channeling are in [07-ipc.md](07-ipc.md).

## Implementation Constraints

- Prefer `transform` and `opacity` changes for compositor friendliness.
- Avoid layout-affecting property animations (`width`, `top`, `left`) for moving parts.
- Keep CSS for simple chrome transitions; reserve JS spring logic for expressive mascot motion.
- SVG part separation (eyes/mouth/tongue) should support independent transforms without raster artifacts.

Platform tradeoffs influencing tray-icon animation fidelity are documented in [02-architecture.md](02-architecture.md).
