---
title: Screen: delete, clear, reopen, and the accessibility pass
spec: history
status: ready-for-agent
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
