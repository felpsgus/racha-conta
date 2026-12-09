---
title: Screen: save button, status, list, reload and write failures
spec: history
status: done
blocked_by: 01, 02
acs: AC-1, AC-4, AC-6, AC-11
---

## What to build

First UI slice (states in `specs/history/design.md`: Save hidden/ready/saved/ready again/failed, Histórico empty/with items/unreadable). The save button and the status line (`aria-live="polite"`) sit after `#result`, never inside it; the "Histórico" section (`h2` with `tabindex="-1"`, `<ul>` of items showing the AC-2 text, empty state) below. Every write re-reads storage first (AC-6). Add the Button and Status rows to `docs/design/system.md` Components with a Changelog line. Item buttons, Apagar and Limpar are ticket 04: render items as text-only rows here if needed, or as the item button without behaviour.

## Acceptance criteria

- [ ] AC-1: Playwright citing `history/AC-1`: button hidden until valid; save adds the item on top and shows "Salvo no histórico."; `aria-disabled` keeps focus and pressing again adds nothing; typing re-enables and clears the status.
- [ ] AC-4: Playwright citing `history/AC-4`: saved items listed again after reload, newest first.
- [ ] AC-6: Playwright citing `history/AC-6`: `setItem` throwing (init script) → failure status, list unchanged, button enabled with focus; another page writing between saves is not lost; unreadable storage on open → empty history.
- [ ] AC-11: Playwright citing `history/AC-11`: empty state text, no "Limpar histórico".
- [ ] `split/*` and `skeleton/*` e2e still pass unchanged. Under ~300 changed lines.

## Comments

- 2026-12-09 implementer (feature/history-03): save button (`#save`, hidden until valid, `aria-disabled` after save, re-enabled and status cleared on any input), visible status `#status`, "Histórico" section (`h2 tabindex="-1"`, empty state, `<ul id="history-list">` of text-only `<li>` rows with the AC-2 text). Every save re-reads storage (`validEntries(load(...))`), then `add` + `save`; the list is re-rendered only when `save` returns true. Button and Status added to `docs/design/system.md`. Tests: `e2e/history.spec.ts` (history/AC-1, AC-4, AC-6 x3, AC-11; São Paulo zone, fixed clock). Results: `npm run check` ok; `npm test` 124/124; `npm run e2e` 20/20 (split/* and skeleton/* unchanged); sdlc tests 9/9; `sdlc.mjs lint` ok. No vitest "config" error seen. **Spec conflict:** the spec asks for `<p role="status">`, but `split/AC-8` asserts `getByRole("status")` has count 0 on the page (to keep `#result` from being live). Since split tests must pass unchanged, the status is `<p id="status" aria-live="polite">` (same implicit semantics as role=status, minus the role). Needs a decision: keep this, or relax split/AC-8's test to target `#result` only and switch to `role="status"`. Spec gaps (chosen): any input clears the status, including a failure message; on save failure the list keeps what was shown (other-tab entries appear only after the next successful write or reload); the status region keeps its line height when empty (no layout jump).
- 2026-12-09 main session: reran check, test (124), e2e (20), sdlc tests (9) and lint in the worktree, all green; fast-forwarded integration/history to 782c61e. Status kept as `aria-live="polite"` (spec and design updated). Done.
