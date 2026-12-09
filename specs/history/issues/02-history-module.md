---
title: Pure history module (validate, add, remove, item text)
spec: history
status: ready-for-agent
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
