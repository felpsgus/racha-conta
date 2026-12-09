---
title: Screen: save button, status, list, reload and write failures
spec: history
status: ready-for-agent
blocked_by: 01, 02
acs: AC-1, AC-4, AC-6, AC-11
---

## What to build

First UI slice (states in `specs/history/design.md`: Save hidden/ready/saved/ready again/failed, Histórico empty/with items/unreadable). The save button and the `role="status"` line sit after `#result`, never inside it; the "Histórico" section (`h2` with `tabindex="-1"`, `<ul>` of items showing the AC-2 text, empty state) below. Every write re-reads storage first (AC-6). Add the Button and Status rows to `docs/design/system.md` Components with a Changelog line. Item buttons, Apagar and Limpar are ticket 04: render items as text-only rows here if needed, or as the item button without behaviour.

## Acceptance criteria

- [ ] AC-1: Playwright citing `history/AC-1`: button hidden until valid; save adds the item on top and shows "Salvo no histórico."; `aria-disabled` keeps focus and pressing again adds nothing; typing re-enables and clears the status.
- [ ] AC-4: Playwright citing `history/AC-4`: saved items listed again after reload, newest first.
- [ ] AC-6: Playwright citing `history/AC-6`: `setItem` throwing (init script) → failure status, list unchanged, button enabled with focus; another page writing between saves is not lost; unreadable storage on open → empty history.
- [ ] AC-11: Playwright citing `history/AC-11`: empty state text, no "Limpar histórico".
- [ ] `split/*` and `skeleton/*` e2e still pass unchanged. Under ~300 changed lines.

## Comments
