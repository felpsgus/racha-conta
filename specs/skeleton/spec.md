---
title: Walking skeleton
status: released
created: 2026-12-08
updated: 2026-12-08
---

## Problem Statement

There is no app yet: nothing builds, nothing is tested, nothing runs in CI. Every feature (split, history) needs a path that already runs end to end.

## Solution

The thinnest Racha Conta that runs: a Vite + TypeScript page titled "Racha Conta", plus a storage module (unit-tested) that later features reuse for the history, with unit, end-to-end and accessibility tests, all green in CI on Linux and Windows.

## User Stories

1. As a developer, I want `npm run dev` to open the app, so that I can see changes.
2. As a developer, I want CI to run type check, lint, format check, unit tests, build and e2e on every push, so that broken changes are caught.

## Acceptance Criteria

- **AC-1.** `npm run build` produces a static site; served with `vite preview`, the page has document title "Racha Conta", a heading "Racha Conta" and `lang="pt-BR"`.
- **AC-2.** `load(key, fallback)` returns the JSON value stored under `key`; it returns `fallback` when the key is missing, holds invalid JSON, or storage throws on read. The app's key is `racha-conta:v1`.
- **AC-3.** `save(key, value)` stores the value as JSON and returns `true`; when storage throws (quota exceeded, storage blocked) it returns `false` and does not throw.
- **AC-4.** CI runs `npm run check`, `npm test`, `npm run build` and `npm run e2e` on Ubuntu and Windows (Node 24), on push and pull request, keeping the template checks (`sdlc.test.mjs`, `sdlc.mjs lint`), and all pass.
- **AC-5.** The page has no axe violations (WCAG 2.2 AA rule set) on initial load at 360 px wide and at 1280 px wide.

## Non-functional Requirements

- Performance: none beyond the project defaults.
- Availability and failure: unavailable or corrupted storage never throws to the page (AC-2, AC-3).
- Accessibility: WCAG 2.2 AA via axe, mobile and desktop widths (AC-5).

## Security and Privacy

- Data: none personal; only app state in the user's own `localStorage`.
- Access: not applicable (no accounts, no server).
- Input and abuse: stored JSON is treated as untrusted on load (AC-2).
- Secrets: none.

## Implementation Decisions

- Scaffold with `npm create vite` (vanilla-ts template), not by hand.
- Scripts: `dev`, `build`, `preview`, `test` (vitest run), `e2e` (playwright test, webServer = `vite preview`; expects `npm run build` first, CI orders it), `check` (tsc --noEmit, eslint, prettier --check).
- `vite.config.ts` sets `base: './'` so the same build works under `vite preview` and a GitHub Pages subpath.
- Prettier and ESLint cover only `src/`, `e2e/` and root config files; `.prettierignore` and ESLint ignores list `.claude/`, `specs/`, `docs/` and `*.md`.
- `tsc --noEmit` covers `src/`, `e2e/` and `*.config.ts`.
- Storage module: `load`/`save` take an optional `Storage`-like object, defaulting to `localStorage`. Keys of other versions are ignored; migration only when a spec needs it.
- Allowed new dev dependencies: vite, typescript, vitest, @playwright/test, @axe-core/playwright, eslint, typescript-eslint, prettier.

## Testing Decisions

- Storage module: Vitest in the node environment with a small `Storage` stub (including one that throws); no jsdom (AC-2, AC-3). Vitest `include: ['src/**/*.test.ts']`.
- Page and axe: Playwright specs in `e2e/` against the built site (AC-1, AC-5).
- AC-4 is proven by the CI run itself; `ci.yml` cites `skeleton/AC-4` in a comment.

## Out of Scope

- Split calculation and history UI (their own specs); the page does not read or write storage yet.
- Deploy workflow to GitHub Pages, PWA/offline, favicon and meta tags.
- Styling and design tokens (design system comes before the split spec); lint and format rules beyond the tools' recommended defaults.
- Do not touch: `.claude/hooks/sdlc.mjs` behaviour.

## Open Questions

- none

## Changelog

- 2026-12-08: created.
- 2026-12-08: /review-spec (product, architect): storage key and fallback defined, storage failures covered (new AC-3), axe at two widths, title in AC-1, lint/test scopes, `base: './'`, out-of-scope list; storage stays a module (page does not use it yet).
- 2026-12-08: approved by the human after /review-spec.
- 2026-12-08: in-progress (/implement-spec started).
- 2026-12-08: human accepted the behaviour when no localStorage exists (load → fallback, save → false), pinned by tests under AC-2/AC-3; formalise in the history spec.
- 2026-12-08: done. Tickets 01-02 merged, code review fixes merged (917b5ad), all checks green locally on Windows; the CI run on Ubuntu/Windows (AC-4) is proven at /pr.
- 2026-12-08: released (PR #1 merged by the human, 4709583).
