---
title: ESLint recommended rules and Playwright CI flags
spec: split
status: ready-for-agent
blocked_by: none
acs: none (postmortem action, spec Implementation Decisions)
---

## What to build

The tooling decision at the end of the spec's Implementation Decisions: add `@eslint/js` with `js.configs.recommended` before `tseslint.configs.recommended`; add `@types/node` referenced only by `/// <reference types="node" />` in `playwright.config.ts` (tsconfig `types` unchanged); Playwright `forbidOnly: !!process.env.CI` and `reuseExistingServer: !process.env.CI`. Fix any lint error the new rules raise in existing code without changing behaviour.

## Acceptance criteria

- [ ] `npm run check`, `npm test`, `npm run build`, `npm run e2e` pass; `src/` still cannot reference `process` (tsc fails if it does: check once by hand, do not commit the probe).

## Comments
