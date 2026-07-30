# Frog Timer Development Rules

Primary source of truth: [reverse-engineering.md](reverse-engineering.md).

This document defines mandatory engineering rules for implementation work in this repository. It is intended for both human contributors and AI coding agents.

## 1. Documentation-First Rule

Before coding any task, contributors must read relevant reference documents in [docs/reference](../reference) and treat [reverse-engineering.md](reverse-engineering.md) as canonical for behavior parity.

Minimum required reads by task type:

- Product behavior tasks: [01-product.md](01-product.md), [04-state-machine.md](04-state-machine.md)
- Window/tray/platform tasks: [02-architecture.md](02-architecture.md), [08-quality.md](08-quality.md)
- Visual/motion tasks: [03-motion.md](03-motion.md), [06-animation.md](06-animation.md)
- Renderer/component tasks: [05-components.md](05-components.md)
- Process communication/tasks involving preload/main/renderer boundaries: [07-ipc.md](07-ipc.md)

## 2. Scope Discipline Rule

- Implement only the current task's explicit scope.
- Do not implement future phases, speculative features, or unrequested architectural expansions.
- Do not introduce hidden behavior changes while touching unrelated modules.

This enforces predictable progress and preserves parity with the reference behavior.

## 3. Fidelity Rule (Reference Parity)

- Popover behavior, timing envelope, and interaction semantics must remain faithful to [reverse-engineering.md](reverse-engineering.md), with interpreted constraints documented in [03-motion.md](03-motion.md) and [04-state-machine.md](04-state-machine.md).
- Character behavior (blink, eye tracking, tongue sequence) must preserve timing and feel described in [06-animation.md](06-animation.md).
- Platform adaptations must follow [02-architecture.md](02-architecture.md), especially Windows tray/popover constraints.

If source uncertainty is encountered (items marked with ⚠️), preserve existing assumptions and avoid locking new behavior as "fact" unless new evidence is provided.

## 4. Maintainability Rule

- Prefer small, cohesive modules with explicit responsibility boundaries.
- Keep timer authority in main process and visual state in renderer as defined by [02-architecture.md](02-architecture.md) and [07-ipc.md](07-ipc.md).
- Avoid coupling animation loops to timer correctness logic.
- Centralize channel names and animation tokens to prevent drift.

## 5. TypeScript Quality Rule

- Ship production-quality TypeScript: strict typing, no implicit `any`, clear types at process boundaries.
- Keep public interfaces typed, especially preload API contracts and IPC payloads.
- Avoid brittle ad-hoc casting that obscures contract errors.

## 6. Electron Security Rule

All Electron changes must follow secure defaults:

- Use preload + `contextBridge`; do not expose raw Node APIs to renderer.
- Keep renderer sandboxed posture where project constraints allow.
- Avoid enabling dangerous webPreferences without explicit justification.
- Limit IPC surface area to documented channels and validated payloads.

IPC structure and ownership details are in [07-ipc.md](07-ipc.md).

## 7. No Placeholder Rule

- No placeholder code.
- No unfinished stubs that fake behavior.
- No `TODO` markers left in committed code or docs for required functionality in current task.

If a required behavior cannot be completed, stop and report the blocker explicitly.

## 8. Build-and-Verify Rule

After every completed task:

1. Build the project.
2. Fix build failures introduced by the task.
3. Confirm behavior remains consistent with relevant reference docs.

Minimum expectation: no task is considered complete if the repository does not build successfully.

## 9. Performance and Smoothness Rule

- Prioritize smooth, stable animations and low background overhead.
- Keep transitions on transform/opacity paths.
- Pause non-essential loops when popover is hidden.
- Respect quality constraints listed in [08-quality.md](08-quality.md).

## 10. Change Hygiene Rule

- Keep edits focused to requested outcomes.
- Avoid broad refactors unless required for correctness, security, or requested scope.
- Preserve existing behavior unless a reference-backed change is required.
- Record assumption-sensitive decisions in docs when behavior source remains uncertain.

## 11. Completion Checklist

Every task should be validated against this checklist before handoff:

1. Required reference docs were consulted.
2. Scope stayed within requested task.
3. No placeholders or TODO markers were introduced.
4. TypeScript contracts remain explicit and safe.
5. Electron security posture is preserved.
6. Behavior fidelity to reference is maintained.
7. Build completed successfully.
8. Performance/smoothness constraints were respected.
