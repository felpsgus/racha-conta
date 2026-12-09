---
title: Pure history module (validate, add, remove, item text)
spec: history
status: done
blocked_by: 01
acs: AC-2, AC-3, AC-5, AC-8
---

## What to build

The pure history module from the spec's Implementation Decisions: the `Entry` type (`GLOSSARY.md` "Entrada"), `validEntries(unknown)` with the AC-5 rules and the AC-3 load cap (ranges from the split constants of ticket 01), `add` (top, cap 50), `remove` by `id`, the item text (AC-2) and the delete accessible name (AC-8), plus the new copy strings and a date formatter with an optional `timeZone`. No DOM, no storage calls.

## Acceptance criteria

- [ ] AC-2: Vitest citing `history/AC-2`: the two example texts with `timeZone: 'America/Sao_Paulo'` (U+00A0 normalised).
- [ ] AC-3: Vitest citing `history/AC-3`: adding to 50 drops the oldest; `validEntries` of 60 valid entries keeps the first 50.
- [ ] AC-5: Vitest citing `history/AC-5`: non-array, each invalid-field case, duplicate `id`, bad `savedAt`, out-of-range and non-integer values dropped; valid ones kept in stored order.
- [ ] AC-8: Vitest citing `history/AC-8`: `remove` drops exactly the entry with that `id` even when another has the same `savedAt`; delete name "Apagar racha de 08/12/26, 21:40, R$ 110,00".

## Comments

- 2026-12-09 implementer (feature/history-02): `src/history.ts` exports `Entry`, `validEntries`, `add`, `remove`, `itemText(entry, timeZone?)`, `deleteName(entry, timeZone?)`; `src/copy.ts` adds `historyCopy` (every Copy-table string), `formatDate(iso, timeZone?)`, `historyItemText`, `deleteName`. Tests: `src/history.test.ts` (history/AC-2, AC-3, AC-5, AC-8). Results: `npm run check` ok; `npm test` 124/124; `npm run e2e` 14/14; sdlc tests 9/9; `sdlc.mjs lint` ok. No vitest "config" error seen (one single-file run mid-TDD reported "no tests" with output truncated; it passed on immediate rerun and every run since). Spec gaps (chosen, tested): an empty-string `id` is invalid; on duplicate `id` the first in stored order is kept; extra stored fields are dropped from the returned entries (so they vanish at the next write); `savedAt` validity is `Date.parse` not NaN (accepts any string the engine parses, not only strict ISO 8601).
- 2026-12-09 (main session): fast-forwarded to 3cb3f74; checks rerun green (124 unit, 14 e2e). Gap choices accepted (empty id invalid, first duplicate id kept, extra fields dropped, savedAt valid when Date.parse succeeds).
