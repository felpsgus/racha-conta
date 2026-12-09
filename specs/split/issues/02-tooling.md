---
title: ESLint recommended rules and Playwright CI flags
spec: split
status: done
blocked_by: none
acs: none (postmortem action, spec Implementation Decisions)
---

## What to build

The tooling decision at the end of the spec's Implementation Decisions: add `@eslint/js` with `js.configs.recommended` before `tseslint.configs.recommended`; add `@types/node` referenced only by `/// <reference types="node" />` in `playwright.config.ts` (tsconfig `types` unchanged); Playwright `forbidOnly: !!process.env.CI` and `reuseExistingServer: !process.env.CI`. Fix any lint error the new rules raise in existing code without changing behaviour.

## Acceptance criteria

- [ ] `npm run check`, `npm test`, `npm run build`, `npm run e2e` pass; `src/` still cannot reference `process` (tsc fails if it does: check once by hand, do not commit the probe).

## Comments

- 2026-12-08 (implementer, feature/split-02): `@eslint/js` + `@types/node` added; `js.configs.recommended` before `tseslint.configs.recommended`; Playwright `forbidOnly`/`reuseExistingServer` on `CI`; `/// <reference types="node" />` in `playwright.config.ts`. Deviation: the reference alone did not keep `process` out of `src/`, because vite's own `.d.ts` references `node`, so any program file importing vite/vitest/playwright pulls Node globals in. `tsconfig.json` now includes only `src`; new `tsconfig.node.json` (extends it, `types` unchanged) covers `e2e` and `*.config.ts`; `check` runs both. Probe `process.env` in `src/` fails tsc (TS2591). check, test (9), build, e2e (3), sdlc tests (9) and lint all pass. No lint fixes were needed in existing code.
- 2026-12-08 (main session): merged in 4b32a1f; checks rerun, Node-globals probe in src/ fails tsc (TS2591) as intended. Deviation accepted: separate tsconfig.node.json instead of the triple-slash-only mechanism.
