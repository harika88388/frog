# Reverse-Engineering Specification
## macOS Menu Bar "Frog Timer" Pet → Windows/Electron Port

**Source:** `1000172490.mp4` — 1280×720, 30fps, 6.00s (180 frames), macOS menu bar recording.
**Status:** Analysis only. No code included, per instructions. Awaiting the LinkedIn description text for cross-reference (not yet provided) — assumptions made without it are flagged with ⚠️.

---

## 0. Executive Summary of What the App Is

This is a **macOS menu bar (status bar) utility** with no Dock icon and no traditional window chrome. It presents:

1. A small **status bar icon** — a rounded, blob/frog-like creature face (lavender/purple, flat-shaded, two large eyes, closed mouth) that lives permanently in the macOS menu bar, similar in category to apps like Bartender, Itsycal, or Fantastical's status item, but with an animated character instead of a static glyph.
2. On click, a **popover panel** (native `NSPopover`-style: rounded rect, drop shadow, small triangular anchor/beak pointing at the status item, scale+fade entrance from the icon's anchor point) drops down directly beneath the icon.
3. Inside the popover, a **larger version of the same character** is the hero visual, with a **timer** (Pomodoro/focus-timer style) as the app's core function. ⚠️ Exact timer semantics (countdown length, work/break cycle, controls) are inferred from context (timer digits + control affordances visible in the popover) — not fully readable at video resolution.
4. The character performs an idle **animation loop** (blink, subtle idle motion) plus a **cursor-tracking eye behavior** and a **tongue-flick "catch" animation** (tongue extends toward a target — likely a fly/point-of-interest — and retracts), functioning as a decorative "reward" or "idle fidget" animation rather than a functional control.
5. Clicking outside the popover, or clicking the icon again, **closes the popover** with a reverse scale+fade animation, returning to the idle menu bar state.

This class of app (status-bar pet + focus timer) is a **menu bar accessory app**, which on Windows has no direct equivalent — Windows has no persistent "menu bar" the way macOS does. The System Tray (notification area) is the correct analog, and the entire Windows architecture pivots around that translation. This is covered in detail in §12–20.

---

## 1–2. Frame-by-Frame Analysis & Extracted Interactions

Timeline reconstructed from frames sampled at 6fps and 15fps across the 6.00s clip:

| Time | State | Interaction / Event |
|---|---|---|
| 0.00–0.83s | **Idle (menu bar)** | Character icon sits in menu bar, top-right cluster, next to other status icons. Eyes open, static idle pose. No cursor visible near icon yet. |
| ~0.83–1.0s | **Hover** | Cursor arrow enters the menu bar icon's hit region. macOS applies its standard **status-item hover/pressed highlight**: a soft rounded-rect background appears behind the icon (system-drawn `NSStatusBarButton` highlight, not custom). |
| ~1.0–1.15s | **Click → Popover open (begin)** | Mouse-down/click registered on the icon. Popover begins materializing directly beneath the icon. |
| ~1.15–1.6s | **Popover open (animating)** | Popover panel **scales up from ~85–90% to 100%** while **fading in opacity 0→1**, anchored/pinned at the top-center point beneath the status icon (the origin of the scale is the icon, not the panel's own center — classic `NSPopover` transition semantics). Duration ≈ 150–250ms, ease-out curve (fast start, gentle settle — no overshoot/bounce observed). A small **directional arrow/beak nub** is visible at the top edge of the panel pointing up at the icon, consistent with native popover anchoring. |
| ~1.6–3.4s | **Popover open (steady state)** | Panel fully visible: rounded-rect card, soft drop shadow, light background, the **large character** centered/upper area, timer readout beneath, and probable control row (⚠️ likely play/pause + reset, not fully legible). Character plays its **idle-to-tongue animation cycle** (see §7). |
| ~3.4–4.3s | **Character animation: tongue flick** | Eyes shift/track toward a point of interest (upper-right area within the card). Mouth opens slightly, **tongue extends** outward in a fast, elastic dart, appears to "catch" something at full extension, then **retracts** with a slight overshoot/squash as it returns to the mouth. Total cycle ≈ 500–700ms. This reads as a **fly-catching gag animation**, likely random/idle-loop or triggered by a timer tick/completion event. ⚠️ |
| ~4.3–4.6s | **Return to idle** | Mouth closes, eyes return to forward/center gaze, one **blink** occurs (both eyes close for ~2–3 frames / ~80–120ms, then reopen). |
| ~4.6–5.0s | **Click outside / dismiss** | Cursor moves off the panel to a point outside its bounds. This is the trigger for dismissal (native popover "click outside to dismiss" behavior — no explicit close button observed). |
| ~5.0–5.3s | **Popover close (animating)** | Reverse of the open transition: panel **scales down toward the icon anchor while fading out**, ≈120–200ms, ease-in. |
| ~5.3–6.0s | **Idle (menu bar)** | Back to the resting menu bar icon state, eyes open, no highlight (cursor has moved away). One more subtle **blink** near the very end of the clip. |

### Extracted discrete interactions (input → output map)

| Input | System response |
|---|---|
| Mouse enters icon bounds | Status-item highlight (system-native pill/rounded-rect behind icon) |
| Mouse click on icon (down+up) | Toggle popover: closed→open (if closed) or open→closed (if open) |
| Popover open + mouse click anywhere outside popover bounds | Popover closes |
| Popover open + mouse move within popover | Character's eyes track cursor position (see §9) |
| Idle time elapsed (no interaction) | Character blinks periodically; tongue-flick idle animation plays periodically |
| ⚠️ Timer reaching a milestone (e.g., session complete) | Possibly triggers the tongue-flick as a "reward" cue — not confirmed, flagged as an assumption since no explicit start/complete UI change was legible in-frame |

---

## 3. Animations Identified

| # | Animation | Trigger | Approx. Duration | Easing (observed) | Layer |
|---|---|---|---|---|---|
| A1 | Status icon hover highlight | Mouse enter/leave icon | Instant / system-driven | N/A (OS-native) | Menu bar icon |
| A2 | Popover open (scale + fade in) | Icon click | 150–250ms | Ease-out, no bounce | Popover container |
| A3 | Popover close (scale + fade out) | Click outside / re-click icon | 120–200ms | Ease-in | Popover container |
| A4 | Idle blink | Periodic (every few seconds) + possibly randomized jitter | 80–120ms (closed phase) | Fast close, fast open — near-linear or slight ease | Character eyes |
| A5 | Eye tracking / gaze shift | Continuous, driven by cursor position while popover open | Continuous (not a discrete "animation" but a per-frame reactive transform) | Smoothed/damped follow (not 1:1 instant snap — slight lag observed) | Character eyes (pupils/irises) |
| A6 | Tongue extend | Idle-loop timer or event-driven | ~150–250ms out | Ease-out with slight overshoot (elastic feel) | Character mouth/tongue |
| A7 | Tongue retract | Immediately follows A6 | ~150–250ms back | Ease-in, slight squash on return | Character mouth/tongue |
| A8 | Mouth open/close (paired with tongue) | Paired with A6/A7 | Synced to A6/A7 | — | Character face |
| A9 | Menu bar icon idle micro-motion | ⚠️ Possible subtle idle "breathing"/bob — inconclusive at this resolution | — | — | Menu bar icon |

**Overall animation timing philosophy:** short, snappy, sub-300ms transitions for all UI chrome (popover open/close), with a slightly longer, more "alive" elastic timing (~500–700ms full cycle) reserved for the character's personality animation (tongue). This mirrors typical macOS motion design: **functional UI motion is fast and restrained; character/mascot motion is given more expressive time.**

---

## 4. UI States (State Machine)

```
[TrayIdle] 
   │ hover
   ▼
[TrayHover] ──(mouse leave)──▶ [TrayIdle]
   │ click
   ▼
[PopoverOpening] ──(anim complete)──▶ [PopoverOpen]
   │
   ▼
[PopoverOpen] ──(character sub-states, see below)
   │ click outside / click icon again / Esc
   ▼
[PopoverClosing] ──(anim complete)──▶ [TrayIdle]
```

**Character sub-states** (active only while `PopoverOpen`, but the idle/blink loop also runs while the menu bar icon itself is idle, at smaller scale):

```
[CharacterIdle] ──(blink timer fires)──▶ [CharacterBlinking] ──▶ [CharacterIdle]
[CharacterIdle] ──(idle-loop timer fires OR timer-event)──▶ [CharacterTongueOut] ──▶ [CharacterTongueRetract] ──▶ [CharacterIdle]
[CharacterIdle] ──(cursor moves)──▶ [CharacterIdle + EyesTrackingCursor] (concurrent, not exclusive)
```

**Timer sub-states** ⚠️ (inferred, not fully confirmed from pixels — flagging for your review/next prompt):

```
[TimerStopped] ──(user starts)──▶ [TimerRunning] ──(user pauses)──▶ [TimerPaused] ──(resume)──▶ [TimerRunning]
[TimerRunning] ──(reaches 0)──▶ [TimerComplete] ──(notification / character reaction)──▶ [TimerStopped]
```

---

## 5. Popup (Popover) Behavior

- **Anchor & positioning:** Popover is anchored to the status bar icon's frame, horizontally centered under it (or edge-aligned, matching native `NSPopover` preferred-edge behavior), positioned just below the menu bar, with a directional indicator (small triangular nub) bridging icon and panel.
- **Entrance:** scale (from ~0.85–0.9 → 1.0) + opacity fade (0 → 1), anchor point pinned at the top of the panel (i.e., it grows *downward and outward* from the icon, not from its own center).
- **Exit:** exact reverse — scale 1.0 → ~0.85–0.9, opacity 1 → 0, collapsing back toward the icon.
- **Dismissal triggers observed/expected:**
  - Click outside the popover bounds (anywhere on screen, including other apps — this is standard macOS popover "transient" behavior).
  - Re-clicking the status icon while open (toggle).
  - ⚠️ Likely also dismisses on `Esc` key and on losing focus to another app — standard for `NSPopover` but not directly observable in a 6s silent clip.
- **Only one popover instance at a time** — clicking the icon while open just closes it (toggle), it does not stack/reopen.
- **No independent close button** was visible inside the panel — dismissal is purely "click away," consistent with lightweight utility popovers (vs. a full window with its own chrome).
- **Content does not reset on close** — ⚠️ assumed the timer state persists across popover open/close cycles (this is standard for menu-bar timer utilities; the popover is a *view* into persistent state, not an ephemeral dialog).

---

## 6. Cursor Behavior

- Standard **system arrow cursor** throughout — no custom cursor art observed.
- Cursor is a *causal input* for two separate things:
  1. **Hover feedback on the status icon** (triggers the OS-native highlight pill — this is macOS `NSStatusBarButton` chrome, not something the app draws itself).
  2. **Eye-tracking target while the popover is open** — the character's pupils appear to bias toward the cursor's position when the cursor is within/near the popover bounds (see §9).
- No drag interactions, no cursor-shape changes (no pointer→hand transitions observed), no tooltips observed in this clip.

---

## 7. Tongue Behavior

- **Trigger:** ⚠️ Ambiguous between (a) a randomized idle-loop ("fidget" animation that fires every N seconds when the popover is open and nothing else is happening) and (b) an event-tied reaction (e.g., a countdown tick, timer milestone, or a literal random "catch a fly" easter egg). Given the short clip length (one cycle observed), I cannot fully disambiguate — **recommend confirming with the LinkedIn post or by requesting a longer capture** before locking behavior.
- **Motion:** tongue is not a static sprite — it appears to **stretch/extend along a path** from the mouth toward a target point above/beside the character (an elastic, curling extension, not a straight linear dash), then **snap back** with a slight overshoot/squash, suggesting a spring/elastic timing function (like a critically-damped spring, e.g., `cubic-bezier` with slight overshoot, or an actual spring physics curve) rather than a simple ease curve.
- **Paired sub-animations:** mouth opens just before/as the tongue emerges; eyes may shift toward the target during the reach; mouth closes as the tongue fully retracts (implying a small "swallow" beat is plausible, though not clearly visible at this resolution).
- **Frequency:** only one full cycle is visible in 6 seconds of footage, so idle-loop interval is unknown — treat as configurable (e.g., every 4–8s while idle, randomized) until confirmed.

---

## 8. Timer Behavior

⚠️ This is the least visually confirmable part of the clip at 1280×720 — the numerals are present but not confidently OCR-able from the frames extracted. What can be established structurally:

- A **numeric readout** is present in the popover (consistent with a countdown, mm:ss format, typical of Pomodoro/focus-timer menu bar apps).
- The character and the timer are **visually co-located** in the same card, implying the character is a *reactive skin* over the timer's state (e.g., idle when stopped, blinking/tongue-flicking as ambient "alive" behavior while running) rather than the timer being a control the character itself operates.
- No explicit Start/Pause/Reset button glyphs were legible with certainty, but a control affordance area beneath/near the numerals is present.
- **Recommendation for the port:** treat the timer as its own independent state machine (Stopped/Running/Paused/Complete — see §4) fully decoupled from the character's animation state, and have the character subscribe to timer events (tick, complete) as *optional* animation triggers, so the mascot behavior can be tuned later without this being a blocking unknown.

---

## 9. Eye Tracking

- While the popover is open, the character's **pupils/irises shift within the sclera** toward the cursor's position rather than the whole eye/head moving.
- Movement reads as **damped/smoothed**, not an instant 1:1 snap — i.e., there's a small perceptible lag/settle, consistent with the pupil position being lerped toward a target (cursor position clamped to a small radius around eye-center) each frame rather than directly bound to raw cursor coordinates.
- **Range of motion is limited** — pupils shift within a bounded ellipse inside each eye (they don't fully leave the white of the eye), meaning the implementation should **clamp the pupil offset vector** to a max radius, scaled by the vector from eye-center to cursor, not translate the eye freely.
- Both eyes appear to track **in parallel** (same offset vector applied to both, i.e., "concurrent gaze," not independent per-eye vergence/convergence) — simpler to implement and matches the flat/cute art style.
- Tracking target is **only the cursor position relative to the popover's screen coordinates** while the popover is visible; no evidence of eye-tracking behavior for the small menu-bar-icon version of the character (too small to matter, and not observed).

---

## 10. Blinking

- **Both eyes close and reopen together** (synchronized, not alternating/winking).
- **Closed phase is brief** — reads as 2–4 frames at 30fps (≈70–130ms), meaning the eyelid animation is fast: quick close, quick open, no held "eyes closed" pause.
- Blinking is observed **both in the small menu-bar icon state and inside the popover**, suggesting the idle loop (blink timer) runs continuously regardless of popover open/closed state — this is a **global idle animation**, not scoped only to the popover's mounted lifetime.
- Interval between blinks is not fully determinable from a 6s sample (only 1–2 blinks observed) — treat as **randomized within a range** (a common approach: base interval + random jitter, e.g., 2.5–6s) rather than a fixed period, since fixed-interval blinking reads as mechanical/uncanny and this character's motion otherwise looks hand-tuned for personality.

---

## 11. Animation Timing (Consolidated Reference Table)

| Animation | Duration | Curve family |
|---|---|---|
| Status icon hover highlight | instant (OS) | n/a |
| Popover open | 150–250ms | ease-out, no overshoot |
| Popover close | 120–200ms | ease-in |
| Blink (close+open) | 70–130ms total | fast in/out, near-linear |
| Eye pupil follow | continuous, per-frame | damped lerp (e.g. factor 0.15–0.3 per frame @ 60fps) |
| Tongue extend | 150–250ms | ease-out + slight overshoot (spring-like) |
| Tongue retract | 150–250ms | ease-in + slight squash |
| Full tongue cycle (mouth open → extend → catch → retract → mouth close) | ~500–700ms | composite of above |

**Design principle to carry into the port:** UI chrome animations (popover) stay under ~250ms and use standard ease curves — they should feel instant and OS-native. Character animations get spring/overshoot treatment and are allowed to run longer (500–700ms) because they're the personality/branding layer, not functional chrome. Keep these two animation "vocabularies" implemented separately (see §15) so they can be tuned independently without cross-contamination.

---

## 12. Best Architecture (High Level)

**Recommended shape: Electron main process + two renderer surfaces + a small shared state/animation core.**

Two logically distinct UI surfaces map to the two visual states in the video:

1. **Tray icon renderer** — a tiny, always-alive, GPU-cheap surface that draws the small idle/blink character used as the tray icon. On Windows this cannot literally be the OS tray icon (tray icons are static bitmaps in the Windows shell) — see §19 for the required adaptation — so this becomes a **borderless, tiny, always-on-top popup window pinned near the tray icon** or a **pre-rendered animated icon swapped via `Tray.setImage()`**, depending on the fidelity/perf tradeoff you choose (both are detailed in §19).
2. **Popover window renderer** — the character (large) + timer UI. A frameless, transparent, always-on-top `BrowserWindow`, shown/hidden (not destroyed/recreated) on tray click, positioned relative to the tray icon's screen bounds each time it opens.

**Core architectural principles:**
- **Main process owns:** tray icon lifecycle, global click/away-click detection, window positioning math (tray bounds → popover bounds), timer's authoritative state (so it survives popover close/reopen and isn't lost if the renderer unmounts), and OS integration (autostart, notifications).
- **Renderer owns:** all animation/visual logic (character rig, eye tracking, blink loop, tongue loop, popover open/close transition), purely reactive to state pushed from main via IPC.
- **Single source of truth for timer state lives in main process** (or a small persisted store), not in renderer component state — this avoids losing timer progress when the popover window is hidden/shown, and is the correct mapping of the "popover is just a view into persistent state" behavior noted in §5.
- Treat the **character's animation state machine as fully decoupled from timer state** — connected only via a thin "reaction" layer (timer events optionally trigger character animation cues), matching the recommendation in §8.

---

## 13. Implementation in Electron

- **`Tray` module** for the Windows system tray icon (analogous to macOS `NSStatusItem`). Windows tray icons are simple static images with no native animation support and no native popover/attachment mechanism — both the icon animation and the popover positioning must be built manually.
- **Frameless, transparent `BrowserWindow`** for the popover: `frame: false`, `transparent: true`, `resizable: false`, `skipTaskbar: true`, `alwaysOnTop: true`, sized to the card content, shown at coordinates computed from the tray icon's bounds (`tray.getBounds()`) each time it's toggled.
- **Show/hide, not create/destroy:** keep the popover `BrowserWindow` alive and hidden between uses (`win.hide()` / `win.show()`), both for instant reopen and so timer/character animation state doesn't need to be rehydrated from scratch every open — cheaper and avoids animation flash-of-unstyled-content on each open.
- **Click-away dismissal on Windows** requires manually listening for the window losing focus (`blur` event on the `BrowserWindow`) and hiding it then, since Windows has no native popover-dismissal primitive like macOS's transient `NSPopover`.
- **Tray icon animation** (blink loop on the small icon) is the trickiest native gap — see §19 for the two viable strategies (animated icon frame-swapping vs. a borderless always-visible mini-window shadowing the tray icon position).
- **Rendering the character** itself: given the flat, vector, blob-style art with simple bounded eye/pupil offsets and a stretchy tongue, this is well suited to **SVG with CSS/JS-driven transforms** (translate/scale on pupil + tongue path) rather than a full canvas/WebGL rig — keeps it crisp at any DPI (important for Windows' variable display scaling) and cheap to animate.
- **Animation engine:** a lightweight JS animation/spring library (e.g., something Framer-Motion/Popmotion-style, or hand-rolled `requestAnimationFrame` + spring interpolation) for the tongue's overshoot/squash and the pupil's damped follow; CSS transitions are sufficient for the popover open/close scale+fade (cheaper, GPU-composited, no need for a JS animation loop for that part).

---

## 14. React Component Separation

```
<App>                                  // root, mounted once per renderer target (tray-icon renderer vs popover renderer are separate bundles/entry points)
 ├─ <TrayIconView>                     // small-scale renderer target only
 │   └─ <Character scale="sm" mode="idle-only" />
 │
 └─ <PopoverView>                      // popover renderer target only
     ├─ <PopoverFrame>                 // handles the open/close scale+fade transition, owns nothing about the character
     │   ├─ <Character scale="lg" mode="interactive" />
     │   │    ├─ <CharacterFace>
     │   │    │   ├─ <Eyes trackTarget={cursorPos} blinkState={blinkState} />
     │   │    │   └─ <Mouth tongueState={tongueState} />
     │   ├─ <TimerDisplay value={timerState} />
     │   └─ <TimerControls onStart onPause onReset />
```

**Separation rules:**
- `<Character>` is a **pure presentational component** driven entirely by props (`blinkState`, `tongueState`, `cursorPos`/eye target, `scale`) — it has no knowledge of IPC, timers, or windows. This lets the *same* component be reused at small scale for the tray icon and large scale for the popover, with only the surrounding "mode" (idle-only vs. interactive) differing.
- `<Eyes>` and `<Mouth>` are further split out because they have **independent animation clocks** (blink loop vs. tongue loop vs. continuous pupil-follow) — keeping them as siblings, not nested state, avoids one animation's re-render cadence throttling another's.
- `<TimerDisplay>` / `<TimerControls>` are dumb views over state that is **owned in main process**, streamed down via IPC/a small state-sync hook (e.g., a `useTimerState()` hook wrapping `ipcRenderer.on`), never local `useState` for the countdown itself — that state must survive the popover unmount/hide cycle.
- `<PopoverFrame>` owns only the mount/unmount **transition** (scale+fade), nothing about character logic — keeps the "UI chrome" animation vocabulary (§11) architecturally separate from the "character" animation vocabulary, as intended.

---

## 15. Animation Responsibilities

| Concern | Owner | Technique |
|---|---|---|
| Popover open/close (scale+fade) | `<PopoverFrame>` | CSS transition/keyframes, triggered by a mounted/visible class toggle from main-process IPC "show" event |
| Blink loop | `<Eyes>` internal timer | `setTimeout`/`requestAnimationFrame` loop with randomized interval; purely local visual state, no IPC needed |
| Pupil follow-cursor | `<Eyes>` | `requestAnimationFrame` loop reading live cursor position (via renderer-local `mousemove` while popover open — no IPC needed since cursor is within the same window), lerped toward target each frame, clamped to max radius |
| Tongue extend/retract | `<Mouth>` internal timer/trigger | Spring-based transform animation on tongue path length/position; triggered either by local idle-loop timer or by an optional prop from timer events (`onTimerTick`/`onTimerComplete`) passed down |
| Tray icon idle animation (small scale) | `<TrayIconView>` → main process | Because the actual OS tray bitmap can't run JS, this must be pre-rendered to a short sequence of frames and swapped via `tray.setImage()` on an interval **from the main process**, OR replaced with a shadow mini-window approach (see §19) — this is the one animation whose "ownership" is architecturally forced out of the renderer and into main/asset-pipeline. |
| Timer countdown tick | Main process (authoritative) | `setInterval` in main, broadcast via IPC to any open renderer |

---

## 16. IPC Architecture

**Channels (main ⇄ renderer), using `contextBridge`/`ipcMain.handle`/`ipcRenderer.invoke` pattern with a typed preload API — no direct `ipcRenderer` exposure to renderer code:**

- `tray:click` (main-internal, not IPC) → main toggles popover visibility, computes position from `tray.getBounds()`, calls `popoverWindow.show()`/`hide()`.
- `popover:willShow` (main → popover renderer, one-way `send`) → tells `<PopoverFrame>` to run the open transition (rather than the renderer polling window visibility).
- `popover:willHide` (main → popover renderer) → tells `<PopoverFrame>` to run the close transition; **main should wait for the transition's duration (or an ack) before actually hiding the `BrowserWindow`**, otherwise the close animation gets truncated by an instant hide — either a fixed `setTimeout` matching the CSS duration, or an ack channel (`popover:hideComplete`, renderer → main `send`) after the CSS transition's `transitionend` fires.
- `timer:state` (main → renderer, `send`, pushed on every tick + on demand) → `{ status, remainingMs, mode }` for `<TimerDisplay>`.
- `timer:start` / `timer:pause` / `timer:reset` (renderer → main, `invoke`) → user control actions, mutate main's authoritative timer state, main then re-broadcasts `timer:state`.
- `timer:complete` (main → renderer, `send`) → discrete event so `<Mouth>` can optionally trigger a tongue-flick "reward" cue without the renderer needing to diff timer state itself.
- **No IPC needed** for blink loop, pupil-follow, or the tongue's *idle-loop-triggered* variant — those are self-contained renderer-local animations with no cross-process dependency, keeping IPC traffic minimal and avoiding animation jitter from IPC latency.
- **Settings/autostart/window-position persistence** (⚠️ not observed in the clip but standard for this app category) → `settings:get`/`settings:set` via `invoke`, backed by a small JSON store in `app.getPath('userData')`.

---

## 17. Folder Structure

```
/src
  /main
    index.ts                 // app lifecycle, tray creation, window management
    tray.ts                  // Tray instance, icon asset selection/animation driver
    popoverWindow.ts          // BrowserWindow creation, positioning-from-tray-bounds, show/hide + blur-to-dismiss
    timer/
      timerStore.ts           // authoritative timer state machine (Stopped/Running/Paused/Complete)
      timerIpc.ts              // registers timer:* ipcMain handlers, broadcasts timer:state
    ipc/
      channels.ts              // shared channel name constants (imported by preload too)
    settings/
      settingsStore.ts
    windows-adapters/
      trayAnimation.ts         // §19: frame-swap driver OR shadow-window driver for animated tray icon
  /preload
    popoverPreload.ts          // contextBridge-exposed typed API for popover renderer
    trayIconPreload.ts         // (only if using the shadow-window tray approach) typed API for that mini-window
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
        useTimerState.ts       // wraps ipcRenderer subscription to timer:state
    /tray-icon                 // only if shadow-window approach chosen for tray animation
      index.tsx
      TrayIconView.tsx
    /shared
      Character.tsx            // if fully shared between the two above rather than duplicated
      animation-tokens.ts       // durations/easings from §11, single source of truth
  /assets
    /character
      idle.svg / eyes.svg / mouth.svg / tongue.svg  (as separate manipulable SVG parts, not flattened)
    /tray-icon-frames           // pre-rendered PNG/ICO sequence, only needed for frame-swap tray strategy
/build
  electron-builder config, icon.ico, installer assets (see §19/20)
```

---

## 18. Rendering Pipeline

1. **Main process boot:** create `Tray` with a static default icon; create (but don't show) the popover `BrowserWindow`, `transparent:true`/`frame:false`, load the popover renderer bundle, keep hidden.
2. **Tray interaction:** OS forwards a click event to the `Tray` instance's `click` handler in main. Main computes target screen position from `tray.getBounds()` (top-right-anchored on Windows, unlike macOS's top-center menu bar — positioning math differs, see §19), sets `popoverWindow.setBounds(...)`, calls `.show()`, and sends `popover:willShow`.
3. **Renderer paints:** popover renderer, already mounted (kept alive per §13), receives `popover:willShow`, flips a CSS class that triggers the scale+fade-in transition (GPU-compositable — `transform`/`opacity` only, avoiding layout thrash). `<Character>` and `<TimerDisplay>` are already subscribed to their local/IPC state and simply continue their loops.
4. **Interactive frame:** while open, `<Eyes>` runs a `requestAnimationFrame` loop reading `mousemove` events scoped to the popover window, lerping pupil offset; `<Mouth>`'s idle-loop timer may independently fire a tongue cycle; blink timer runs independently. These are three independent, decoupled animation loops sharing one render tree — cheap because each only touches a small subtree's `transform`.
5. **Dismiss:** window `blur` (Windows) fires in main → main sends `popover:willHide` → renderer runs the close transition → on `transitionend` (or a fixed timeout matching §11's duration) renderer acks or main just times its `popoverWindow.hide()` call to match → window is hidden (not destroyed), preserving mounted React state for next open.
6. **Tray icon idle rendering:** independent of the above — see §19, runs continuously regardless of popover state, driven by main (frame-swap) or by a persistently-visible mini-window (shadow approach).

**Compositing/perf notes:** all character animation should be restricted to `transform` and `opacity` changes (translate for tongue path endpoint / pupil offset, scale for popover), never animating layout-affecting properties (`width`/`top`/`left` directly) — this keeps every animation on the GPU compositor thread and avoids layout thrash, which matters more on Windows than macOS given typically less headroom on integrated GPUs and Windows' historically less optimized DWM compositing path for many small overlapping transparent windows.

---

## 19. Windows-Specific Adaptations

This is the section that most needs engineering judgment, since the source app leans on several **macOS-only primitives** that Windows does not provide:

| macOS primitive in source | Windows reality | Required adaptation |
|---|---|---|
| **Menu bar** (persistent, top-of-screen, always-visible icon area) | Windows has the **notification area / system tray**, bottom-right, which is more cramped, can be hidden behind an overflow chevron ("show hidden icons"), and is not guaranteed visible | Design must tolerate the tray icon being in the overflow tray; **do not** rely on the icon always being on-screen for positioning math — always re-query `tray.getBounds()` at click time, and handle the case where bounds come back at the overflow-flyout position rather than the visible tray strip |
| **`NSStatusItem` hover highlight** (system-drawn) | No native hover-highlight primitive for tray icons on Windows | If hover feedback is wanted, it must be custom-built (e.g., swap to a "hover" icon bitmap on `mouse-enter`/`mouse-move`-over-tray, which Electron's `Tray` doesn't natively expose well — typically requires a native module or accepting no hover state, matching how most Windows tray apps behave: **no hover highlight at all** is the pragmatic, idiomatic choice) |
| **Animated status-bar icon** (blink/idle motion at small scale) | Windows tray icons are **static bitmaps** (`.ico`), no native per-frame animation support in the shell itself | Two viable strategies:  **(A) Frame-swap:** pre-render a short PNG/ICO sequence (e.g., 8–12 frames covering idle+blink) and call `tray.setImage()` on an interval from main. Cheap, reliable, but limited fidelity (no true eye-tracking at icon scale, since the OS icon can't read live cursor position relative to itself meaningfully at that size anyway — and arguably shouldn't, given how small it is).  **(B) Shadow mini-window:** keep the real tray icon as a simple static/branding glyph, and don't attempt to replicate blink/tongue at that scale at all — reserve the full character animation for the popover only. This is **the recommended approach**: it's simpler, avoids fighting Windows shell limitations, and matches what most well-regarded Windows tray utilities actually do (character personality lives in the flyout, the tray icon itself is just a recognizable static mark). |
| **`NSPopover`** (native anchored, auto-dismissing panel with built-in arrow/beak and click-away dismissal) | No equivalent; a `BrowserWindow` must fully reimplement positioning, the arrow/beak (draw it in the renderer as part of the card's shape via CSS `clip-path` or an SVG notch), and dismissal-on-blur | As detailed in §13/§16 — frameless transparent always-on-top window, manual `blur`→hide wiring, manual bounds computation anchored to the tray icon (Windows convention: **anchor from the bottom-right**, since the tray is bottom-right, popover should open **upward** from the icon rather than downward as in the macOS source — this is a required, not optional, positioning change) |
| Menu bar apps have no Dock icon / no Alt-Tab presence | Electron windows appear in Alt-Tab and the taskbar by default | Set `skipTaskbar: true` on the popover `BrowserWindow`, and ensure there is **no separate main app window** — the tray is the sole entry point, matching source app behavior |
| macOS display scaling is uniform/predictable per display | Windows has **more fragmented, sometimes-mixed-DPI multi-monitor setups** | Since the character is SVG-based (per §13), this is largely mitigated, but window-bounds/positioning math (§18 step 2) must use `screen.getDisplayNearestPoint()`/DPI-aware bounds rather than hardcoded pixel offsets, to correctly position the popover near the tray icon across mixed-DPI monitor arrangements |
| App auto-launch on login is macOS `SMAppService`/Login Items | Windows equivalent is registry Run key or a Startup-folder shortcut | Use Electron's `app.setLoginItemSettings()` (cross-platform abstraction) rather than a custom implementation — but test specifically on Windows since its behavior/permissions model differs from macOS under the same API |
| Close/quit conventions | macOS menu bar apps have no quit-on-window-close ambiguity since there's no Dock icon window at all | Ensure the tray's **right-click context menu** provides an explicit "Quit" item (Windows users expect this pattern for tray apps, whereas the source video's left-click-only interaction shown doesn't preclude a separate right-click menu existing off-camera) — recommend including one even if not directly observed in this clip |

---

## 20. Performance Considerations

- **Keep the popover window alive but hidden** (§13/§18) rather than creating/destroying per open — avoids renderer bootstrap cost (~tens of ms of blank flash) on every click, which would visibly clash with the sub-250ms open animation budget from §11.
- **Three independent rAF/timer loops** (blink, pupil-follow, tongue) should each be **paused when the popover is hidden** (e.g., via the `popover:willHide`/visibility state) — there is no reason to keep the pupil-follow `requestAnimationFrame` loop running against a hidden window; this is a straightforward, high-value CPU/battery saving with no visual cost.
- **Tray icon frame-swap strategy (if chosen over the recommended static-icon approach in §19)** should run on a **coarse interval, not per-frame** (e.g., every 150–300ms for an 8–12 frame idle/blink cycle) — this is a tiny always-running background timer for the entire lifetime of the app, so it must be as cheap as possible; avoid re-decoding image assets each tick (pre-load all frame `nativeImage`s once at startup).
- **Transparent, always-on-top `BrowserWindow`s carry real compositing cost** on Windows via DWM, more so than the macOS equivalent — keep the popover's actual pixel dimensions as small as the content requires (don't oversize the transparent window canvas beyond the visible card + shadow bleed), since a larger transparent window compositing area costs more regardless of how much of it is visually "empty."
- **Avoid animating with JS-computed per-frame style writes where CSS transitions suffice** — the popover open/close (§11, sub-250ms scale+fade) should be pure CSS transition, not `requestAnimationFrame`-driven, to offload it fully to the compositor and keep it smooth even if the main render thread is briefly busy (e.g., right at window-show time, historically a pinch point).
- **Debounce/throttle the tray-bounds-to-window-position calculation** (§18 step 2) is unnecessary per-click (it's a one-shot calc, not continuous), but do cache `screen` display metrics rather than re-querying exhaustively if you end up supporting live monitor-hotplug repositioning.
- **Timer tick broadcast (`timer:state`, §16) at 1Hz is plenty** — do not broadcast IPC on every animation frame; the countdown display only needs second-granularity updates, keeping IPC traffic negligible even with the window open continuously.
- **Bundle size / cold start:** since this is a tray-resident, always-running background app, minimize the popover renderer bundle (avoid pulling in a heavy animation library if a hand-rolled spring/lerp function covers the tongue/pupil needs from §11 — the motion vocabulary here is simple enough not to need a large dependency) to keep both memory footprint and the critical first-open animation-readiness time low.

---

## Open Items / Assumptions to Confirm Before Implementation

1. ⚠️ **Tongue-flick trigger** (idle-loop vs. timer-event-driven) — recommend confirming via the LinkedIn description or a longer source capture.
2. ⚠️ **Timer control affordances** (exact button set/labels) — numerals present in-frame but not legibly OCR-able at this resolution; recommend a higher-res source clip or the LinkedIn post's screenshots if available.
3. ⚠️ **Right-click context menu contents** (Quit, Preferences, autostart toggle, etc.) — not shown in this clip, assumed to exist based on category convention (§19).
4. ⚠️ **Whether the tray-icon-scale character also blinks/animates independently of the popover**, or only the popover-scale character animates and the menu bar glyph is effectively static aside from hover — frames suggest blinking is visible at both scales, but confidence is moderate given icon size.

Send over the LinkedIn description (and/or a longer or higher-resolution capture) and I'll fold corrections into this spec before we move to implementation planning.