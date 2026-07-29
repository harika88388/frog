# Copilot Instructions for Frog Timer

These instructions apply to all AI-assisted development in this repository.

## Source of Truth and Required Reading

- Always treat [docs/reference/reverse-engineering.md](../docs/reference/reverse-engineering.md) as the master specification.
- Before writing code, read relevant docs in [docs/reference](../docs/reference):
  - [docs/reference/01-product.md](../docs/reference/01-product.md)
  - [docs/reference/02-architecture.md](../docs/reference/02-architecture.md)
  - [docs/reference/03-motion.md](../docs/reference/03-motion.md)
  - [docs/reference/04-state-machine.md](../docs/reference/04-state-machine.md)
  - [docs/reference/05-components.md](../docs/reference/05-components.md)
  - [docs/reference/06-animation.md](../docs/reference/06-animation.md)
  - [docs/reference/07-ipc.md](../docs/reference/07-ipc.md)
  - [docs/reference/08-quality.md](../docs/reference/08-quality.md)
  - [docs/reference/09-development-rules.md](../docs/reference/09-development-rules.md)

## Implementation Standards

- Write production-quality TypeScript.
- Keep code strongly typed, especially across preload, main, and renderer boundaries.
- Keep code modular and maintainable.
- Favor explicit contracts over implicit behavior.

## Electron Security Requirements

- Use preload + `contextBridge` APIs for renderer access.
- Do not expose raw `ipcRenderer` or Node primitives directly to untrusted renderer code.
- Keep IPC channels minimal, typed, and validated.
- Avoid insecure BrowserWindow/webPreferences settings unless explicitly required and justified.

## Delivery Requirements

- Do not generate placeholder code.
- Do not leave TODO comments.
- Do not implement future phases or speculative features.
- Complete only the task requested now.

## Build and Verification

- Build after every task completion.
- Resolve build failures caused by the task before considering it done.
- Ensure behavior remains faithful to reference docs.

## Animation and UX Fidelity

- Keep all animation behavior faithful to reference timing and feel.
- Prioritize maintainability and smoothness.
- Preserve separation of concerns between UI chrome motion and character personality motion.
