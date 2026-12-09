---
title: Pure split and copy modules (parse, math, share text)
spec: split
status: ready-for-agent
blocked_by: none
acs: AC-1, AC-2, AC-3, AC-4, AC-6
---

## What to build

The pure core every screen uses, per the spec's Implementation Decisions: the split module (parse conta/gorjeta/pessoas into a value or `empty`/`format`/`range`, compute tip, total and groups `[{count, share}]` larger first, integer cents only) and the copy module (all interface strings from `specs/split/design.md` Copy table, the BRL formatter, `sharesText(groups)` for the AC-6 lines and the AC-8 announcement sentence). No DOM. Names from `GLOSSARY.md`.

## Acceptance criteria

- [ ] AC-1: Vitest table test citing `split/AC-1` with every tip/total example.
- [ ] AC-2: Vitest table test citing `split/AC-2`: groups for 110,00/3, 100,00/4, 0,06/7; shares sum to total.
- [ ] AC-3: Vitest table test citing `split/AC-3`: every valid, format and range example, and spaces-only = empty.
- [ ] AC-4: Vitest table test citing `split/AC-4`: gorjeta and pessoas valid, format and range examples.
- [ ] AC-6: Vitest test citing `split/AC-6`: the four share-line examples, U+00A0 normalised; plus the AC-8 sentence for 110,00/3 at 10%.

## Comments
