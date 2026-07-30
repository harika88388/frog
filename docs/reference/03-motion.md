# Frog Timer Motion Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document defines motion vocabulary, timing windows, easing families, and motion design principles.

## Motion Inventory

| ID | Animation | Trigger | Approx. Duration | Easing / Feel | Layer |
|---|---|---|---|---|---|
| A1 | Status icon hover highlight | Mouse enter/leave icon | Instant/system-driven | OS-native | Tray/menu-bar icon |
| A2 | Popover open (scale + fade in) | Icon click | 150-250ms | Ease-out, no bounce | Popover container |
| A3 | Popover close (scale + fade out) | Click outside / icon re-click | 120-200ms | Ease-in | Popover container |
| A4 | Blink | Periodic + randomized jitter | 80-120ms closed phase | Fast close/open, near-linear or slight ease | Eyes |
| A5 | Eye follow | Continuous while open | Continuous | Damped/smoothed follow (lagged, not snap) | Pupils/irises |
| A6 | Tongue extend | Idle loop or event reaction (⚠️ trigger uncertain) | ~150-250ms outward | Ease-out with slight overshoot / spring feel | Mouth/tongue |
| A7 | Tongue retract | Immediately after extend | ~150-250ms return | Ease-in with slight squash on return | Mouth/tongue |
| A8 | Mouth open/close | Coupled to tongue cycle | Synced to A6/A7 | Coupled pose transition | Face |
| A9 | Tray icon micro-motion | ⚠️ Possible subtle breathing/bob | Inconclusive | Inconclusive | Small icon |

## Consolidated Timing Table

| Animation | Duration | Curve family |
|---|---|---|
| Status icon hover highlight | Instant (OS) | n/a |
| Popover open | 150-250ms | ease-out, no overshoot |
| Popover close | 120-200ms | ease-in |
| Blink (close+open) | 70-130ms total | fast in/out, near-linear |
| Eye pupil follow | Continuous per-frame | damped lerp (roughly 0.15-0.3 follow factor/frame at 60fps) |
| Tongue extend | 150-250ms | ease-out + slight overshoot (spring-like) |
| Tongue retract | 150-250ms | ease-in + slight squash |
| Full tongue cycle (open -> extend -> catch -> retract -> close) | ~500-700ms | composite multi-phase |

## Motion Design Principles

1. Functional chrome motion stays short and restrained.
2. Character personality motion can be longer and expressive.
3. UI and character motion vocabularies must be separable and independently tunable.

Applied interpretation:

- Popover open/close are utility transitions (sub-250ms target, standard easing).
- Tongue sequence is mascot expressiveness (~500-700ms full sequence with spring personality).

## Anchor Semantics for Popover Motion

- Open is not center-origin scale.
- Scale origin is anchored to icon attachment point.
- In source (macOS): grows downward/outward from top anchor under status item.
- In Windows adaptation: same anchored behavior concept, but geometric direction should align with tray placement (typically opens upward from bottom-right tray area).

Platform geometry details are in [02-architecture.md](02-architecture.md).

## Motion Boundary Guidance

- Use transform/opacity for transitions to keep GPU compositing path.
- Avoid layout-affecting animation properties for popover and character parts.
- Keep tongue, blink, and pupil follow independently clocked so one cadence does not stall another.

Mechanics ownership by component/process is detailed in [06-animation.md](06-animation.md).

## Known Uncertainty

- ⚠️ Tongue trigger source is not fully confirmed.
- ⚠️ A9 tray micro-motion is inconclusive at available resolution.

Validation handling is tracked in [08-quality.md](08-quality.md).
