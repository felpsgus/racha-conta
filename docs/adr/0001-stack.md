# 1. Stack: static web app, Vite + TypeScript, no framework

Date: 2026-12-08 · Status: accepted

## Context

Racha Conta is one screen: bill, tip %, people → amount per person, plus a local history. One person uses it on their phone at the table. No accounts, no sync (see `docs/product.md` non-goals).

## Decision

A static web app built with Vite and plain TypeScript (no UI framework), history in the browser's `localStorage`, hosted on GitHub Pages.

| Topic | Choice |
|---|---|
| Runtime / build | Node 24 LTS (CI on 24), Vite, TypeScript strict |
| UI | Plain DOM + semantic HTML; no component library |
| Unit tests | Vitest; a test cites its AC in the test name, e.g. `it('split/AC-2: cents are distributed so parts sum to the total')` |
| End-to-end / UI evidence | Playwright (Chromium), run against `vite preview` |
| Accessibility | `@axe-core/playwright` in the e2e suite (WCAG 2.2 AA rules) |
| Quality | Prettier (format), ESLint + typescript-eslint (lint), `tsc --noEmit` (types) |
| Data | `localStorage` only; versioned key, JSON. Money held as integer cents, never floats |
| Hosting / deploy | GitHub Pages via a workflow the human triggers on `main`; rollback = redeploy previous commit |
| Secrets / config | none (no backend, no keys) |
| Observability | none beyond the browser console; no telemetry (no backend to send it to) |
| Dependencies | npm, lockfile committed, Dependabot weekly |

## Consequences

- No backend means no server defaults (health routes, JSON logs, trace ids, Testcontainers) apply; revisit if sync or login is ever added.
- History lives on one device and is lost if the user clears site data. Accepted by the product.
- Without a framework, the DOM code stays small by keeping logic in pure functions (split, history) tested with Vitest, and the screen thin.
- 2026-12-08: TypeScript pinned to `~6.0` because typescript-eslint 8 supports `<6.1.0`; move to 7 when typescript-eslint does (skeleton postmortem).
