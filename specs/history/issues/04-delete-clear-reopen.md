---
title: Screen: delete, clear, reopen, and the accessibility pass
spec: history
status: done
blocked_by: 03
acs: AC-8, AC-9, AC-10, AC-12
---

## What to build

Second UI slice on top of ticket 03: the item button (reopen, hidden suffix "Abrir no cálculo"), "Apagar" per item, "Limpar histórico" with `window.confirm`, their status messages and focus rules, all writes through the AC-6 re-read path; then the AC-12 checks with 50 items seeded by an init script.

## Acceptance criteria

- [ ] AC-8: Playwright citing `history/AC-8`: delete removes one entry (list and storage), "Racha apagado.", focus to the item below / above / heading.
- [ ] AC-9: Playwright citing `history/AC-9`: dialog message checked; dismiss changes nothing; accept empties list and storage, "Histórico apagado.", focus on the heading.
- [ ] AC-10: Playwright citing `history/AC-10`: reopen fills `100,00` / `10` / `3`, clears errors and status, shows the result, announces once after 500 ms (clock), enables save, focus in conta.
- [ ] AC-12: Playwright citing `history/AC-12`: axe clean at 360 px (empty, items, status shown); history buttons ≥ 44 px and in Tab order; no horizontal scroll at 320 px with 50 items.
- [ ] Under ~300 changed lines.

## Comments

- 2026-12-09 implementer (feature/history-04): each `<li>` now holds a `.history-item` button (item text plus visually hidden "Abrir no cálculo"; reopens via `toFieldText`, clears errors and status, renders, one `announce`, re-enables save, focuses conta) and an "Apagar" secondary button (`aria-label` from `deleteName`). `#clear` (secondary) below the list, hidden when empty, uses `window.confirm`. Delete and clear go through the existing `write()` (re-read, apply, `save`, render only on `true`). Delete focus is by position in the re-rendered list: Apagar at the same index, else index-1, else the heading. Secondary Button and History item added to `docs/design/system.md`. Tests in `e2e/history.spec.ts`: history/AC-8, AC-6 (delete failure), AC-9, AC-10 x2, AC-12 x5. Ticket 03's exact-text assertions now target `.history-item` (same strings plus the hidden suffix), because the `<li>` also contains "Apagar". Results: `npm run check` ok; `npm test` 124/124; `npm run e2e` 30/30; sdlc tests 9/9; lint ok. Diff about 374 lines (about 280 of them tests), over the ~300 target. Spec gaps (chosen): delete focus uses position in the list as re-read from storage (another tab's entries can shift it); the clear confirm is shown before storage is touched, and a failed clear shows the failure status with focus on "Limpar histórico"; delete and clear leave the save button as it was.
- 2026-12-09 main session: reran check, test (124), e2e (30), sdlc tests (9) and lint, all green; fast-forwarded integration/history to 4542d9f. Diff ~374 lines (≈280 tests) accepted. Done.
