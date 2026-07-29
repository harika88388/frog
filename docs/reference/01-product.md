# Frog Timer Product Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

## Source Capture Metadata

- Source artifact: `1000172490.mp4`
- Resolution/frame rate/length: 1280x720, 30fps, 6.00s (180 frames)
- Capture context: macOS menu bar recording
- Analysis state: analysis-only; no implementation code in source document
- LinkedIn description cross-reference: not provided at analysis time
- Any behavior marked with ⚠️ is explicitly uncertain and was flagged as such in the source analysis

## Product Definition

The app is a macOS status bar utility with no Dock icon and no traditional window chrome.

Visible product surfaces:

1. Status bar icon: rounded blob/frog-like face, lavender/purple, flat-shaded, two large eyes, closed mouth.
2. Popover on click: native NSPopover-style card with rounded rectangle, drop shadow, and directional arrow/beak anchored to status item.
3. Popover content: larger character plus timer UI (Pomodoro/focus-timer style by context).

Core behaviors:

- Character idle loop (blink, subtle idle motion).
- Cursor-reactive eyes while popover is open.
- Tongue-flick catch animation (extend toward target, retract with overshoot/squash feel).
- Popover closes by click-away or icon toggle.

Category classification:

- This is a menu bar accessory app.
- Windows has no direct menu bar equivalent; notification area (system tray) is the analog.

Windows translation strategy overview is documented in [02-architecture.md](02-architecture.md).

## Reconstructed Interaction Timeline (Frame-Derived)

| Time | State | Interaction / Event |
|---|---|---|
| 0.00-0.83s | Idle (menu bar) | Character icon sits in top-right icon cluster; eyes open; static idle pose. |
| ~0.83-1.0s | Hover | Cursor enters icon hit region; macOS status-item hover/pressed highlight appears (system-drawn NSStatusBarButton highlight). |
| ~1.0-1.15s | Click -> popover open begin | Mouse click on icon begins popover materialization below icon. |
| ~1.15-1.6s | Popover opening | Scale from ~85-90% to 100% and opacity 0->1. Anchor is top-center under status icon. Duration ~150-250ms, ease-out, no bounce. Directional beak visible. |
| ~1.6-3.4s | Popover steady state | Panel fully visible: rounded card, soft shadow, light background, large character, timer readout, probable control row (⚠️ play/pause/reset likely but not fully legible). |
| ~3.4-4.3s | Tongue-flick cycle | Eyes shift toward point of interest, mouth opens, tongue extends quickly, apparent catch beat, tongue retracts with slight overshoot/squash. Cycle ~500-700ms. Read as fly-catching gag (⚠️ trigger ambiguity). |
| ~4.3-4.6s | Return to idle | Mouth closes, eyes return forward, one synchronized blink (~2-3 frames, ~80-120ms). |
| ~4.6-5.0s | Dismiss trigger | Cursor moves outside popover bounds, triggering close. |
| ~5.0-5.3s | Popover closing | Reverse transition: scale down toward icon anchor + fade out; ~120-200ms, ease-in. |
| ~5.3-6.0s | Idle (menu bar) | Resting icon state resumes; no hover highlight; subtle blink near clip end. |

## Input -> Output Interaction Contract

| Input | System response |
|---|---|
| Mouse enters icon bounds | System-native status-item highlight pill/rounded rectangle appears behind icon |
| Mouse click on icon | Toggle popover: closed->open or open->closed |
| Popover open + click outside popover bounds | Popover closes |
| Popover open + mouse move within popover | Eyes track cursor position (details in [06-animation.md](06-animation.md)) |
| Idle time elapsed | Periodic blink and periodic tongue-flick idle animation |
| ⚠️ Timer milestone (example: session complete) | Possible tongue-flick reward cue; not confirmed from this clip |

## Popover Product Semantics

- One popover instance only.
- Icon click while open toggles closed; no stacking/reopening duplicate panels.
- No visible in-panel close button.
- Dismissal is lightweight click-away pattern.
- ⚠️ Persisted timer state across open/close is inferred as expected for utility class.

Detailed state behavior and transitions are in [04-state-machine.md](04-state-machine.md).

## Cursor Semantics

- Cursor style remains standard system arrow.
- Cursor is causal input for:
  1. Status icon hover feedback.
  2. Eye-tracking target while popover is open.
- No observed drag interactions.
- No observed cursor-shape transitions.
- No observed tooltips in the clip.

## Timer Product Layer (Observed vs Inferred)

Observed:

- Numeric timer readout exists in popover.
- Character and timer are co-located in same card.

Inferred with caution:

- Timer likely countdown in mm:ss style.
- Control affordance area likely present below/near numerals.
- Character should be treated as reactive skin over independent timer logic.

Timer state model details and uncertainty boundary are formalized in [04-state-machine.md](04-state-machine.md).

## Confirmations Still Required (From Source Analysis)

1. ⚠️ Tongue-flick trigger source: random idle loop vs timer-event-driven.
2. ⚠️ Exact timer controls and labels due to legibility limits.
3. ⚠️ Right-click tray menu contents (Quit, Preferences, autostart toggle, etc.).
4. ⚠️ Whether tray-scale character truly animates independently or appears static most of the time.

Validation and risk-handling coverage for these open items is in [08-quality.md](08-quality.md).
