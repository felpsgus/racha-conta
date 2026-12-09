---
title: Scaffold the app, page, e2e with axe, and CI product checks
spec: skeleton
status: done
blocked_by: none
acs: AC-1, AC-4, AC-5
---

## What to build

`npm create vite` (vanilla-ts) in the repo root, trimmed to a page with title and heading "Racha Conta" and `lang="pt-BR"`. Scripts `dev`, `build`, `preview`, `test`, `e2e`, `check` as the spec's Implementation Decisions say, with `base: './'`, the lint/format/type-check scopes and the Vitest include. Playwright specs in `e2e/` run against `vite preview` and check the page and axe at 360 px and 1280 px. CI (`.github/workflows/ci.yml`) already lists the product steps; make them pass on both systems.

## Acceptance criteria

- [ ] AC-1: Playwright test cites `skeleton/AC-1`; checks title, heading and `lang` on the built site.
- [ ] AC-4: `npm run check`, `npm test`, `npm run build`, `npm run e2e` all pass locally; `ci.yml` keeps its `skeleton/AC-4` comment and the template checks.
- [ ] AC-5: Playwright test cites `skeleton/AC-5`; zero axe violations (WCAG 2.2 AA tags) at both widths.

## Comments

- 2026-12-08 implementer (feature/skeleton-01): scaffolded with `npm create vite` (vanilla-ts), demo removed; page is static `index.html` (no script yet). AC-1 and AC-5 in `e2e/page.spec.ts`; AC-4 locally: check, test, build, e2e (3 passed), sdlc tests (9 passed) and lint ok. Deviations for review: typescript pinned `~6.0` (vite's template ships 7.0, which typescript-eslint 8 does not support, peer `<6.1.0`); ESLint uses `typescript-eslint` recommended only (`@eslint/js` is not in the allowed list); Vitest `passWithNoTests: true` so `npm test` passes before ticket 02 adds tests; Playwright config avoids `process.env` (no `@types/node` allowed), so `reuseExistingServer` is always true.
- 2026-12-08 (main session): merged in 8644b87; checks rerun locally on Windows, all green. CI on Ubuntu/Windows not run yet.
