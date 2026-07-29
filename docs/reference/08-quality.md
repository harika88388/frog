# Frog Timer Quality, Performance, and Validation Reference

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document captures performance constraints, platform quality concerns, and unresolved validation items.

## Performance Constraints

### Popover lifetime strategy

- Keep popover BrowserWindow alive and hidden between opens.
- Avoid create/destroy per click to prevent first-paint flash and preserve animation readiness.

### Loop lifecycle control

- Pause animation loops when popover is hidden:
  - Pupil-follow rAF loop.
  - Blink/tongue schedulers where not needed.
- Avoid invisible-window CPU burn.

### Tray frame-swap strategy cost controls (if chosen)

- Do not update tray icon at per-frame frequencies.
- Use coarse interval (roughly 150-300ms per step for compact cycle).
- Preload and cache frame images once; avoid repeated decode/allocation each tick.

### Compositing footprint controls

- Transparent always-on-top windows are composition-costly on Windows.
- Keep popover window bounds tight to visible card + shadow bleed.
- Avoid oversized transparent surfaces.

### Animation pipeline efficiency

- Use CSS transitions for popover open/close.
- Prefer transform/opacity-only updates for animated elements.
- Avoid per-frame JS style writes where CSS can express the motion.

### IPC frequency discipline

- Timer state broadcast at 1Hz is sufficient for display.
- Do not couple timer IPC to frame-by-frame animation loops.

### Bundle and memory footprint

- Tray utility is always-running background app.
- Keep renderer bundle lean.
- Avoid heavy animation dependencies if simple spring/lerp utilities cover required motion vocabulary.

## Platform Quality Risks and Adaptation Checks

### Tray placement variability

- Tray icon may be in overflow flyout.
- Always compute popover position from live tray bounds at click time.

### Hover feedback mismatch

- Windows may have no practical hover-highlight parity.
- Ensure UX remains coherent without hover pill effect.

### Directional positioning parity

- macOS source opens downward from top bar.
- Windows adaptation should open upward from bottom-right tray zone.

### Mixed DPI monitor behavior

- Verify positioning and scaling across mixed-DPI, multi-monitor setups.
- Avoid hardcoded pixel offsets.

### Accessory-app shell behavior

- Ensure no taskbar clutter / Alt-Tab presence for popover window.
- Keep tray as primary entry point.

### Quit path clarity

- Provide explicit tray context-menu Quit action for Windows expectations.

## Validation Checklist

1. Popover opens anchored to tray bounds with correct directional geometry.
2. Open/close durations fall within the motion ranges in [03-motion.md](03-motion.md).
3. Close animation is visible and not truncated by immediate `hide()`.
4. Timer continues correctly while popover is hidden then re-opened.
5. Eye tracking remains clamped and smoothed; no pupil clipping.
6. Tongue cycle timing and pose sequence align with source behavior.
7. Hidden popover consumes minimal CPU due to paused animation loops.
8. Tray overflow and mixed-DPI positioning remain correct.

## Confirmations Pending (Explicit Source Uncertainties)

1. ⚠️ Tongue trigger logic: idle-randomized vs timer-event-coupled.
2. ⚠️ Exact timer controls and labels (source legibility limit).
3. ⚠️ Right-click tray menu options not visible in clip.
4. ⚠️ Tray-scale animation confidence is moderate due icon size/resolution.

These should be resolved with higher-resolution or longer capture and/or LinkedIn source description before locking strict parity requirements.

## Cross-Document Links

- Product-level observed behavior: [01-product.md](01-product.md)
- Architecture/platform adaptation: [02-architecture.md](02-architecture.md)
- Motion timing targets: [03-motion.md](03-motion.md)
- State transition contracts: [04-state-machine.md](04-state-machine.md)
- Component boundaries: [05-components.md](05-components.md)
- Animation mechanics ownership: [06-animation.md](06-animation.md)
- IPC process contracts: [07-ipc.md](07-ipc.md)