---
title: Pure split and copy modules (parse, math, share text)
spec: split
status: done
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

- 2026-12-08 (implementer, `feature/split-01`): `src/split.ts` (`parseBill`, `parseTipPercent`, `parsePeople` → number or `"empty"`/`"format"`/`"range"`; `split(bill, tipPercent, people)` → `{tip, total, groups}`; tip percent in hundredths of a percent) and `src/copy.ts` (`copy` strings incl. `copy.errors[field][format|range]`, `formatBRL`, `sharesText(groups)` → lines, `announcement(split)` → AC-8 sentence). Tests: `src/split.test.ts` (AC-1..AC-4), `src/copy.test.ts` (AC-6, AC-8 sentence). npm test 70/70, check/build/e2e (3/3)/sdlc tests (9/9)/lint green. Note: the AC-8 sentence needs tip and total, so it is `announcement(split)` built on `sharesText(groups)`, not `sharesText` alone. Gorjeta default `10` is left to ticket 03 (e2e).
- 2026-12-08 (main session): merged in aa8d45d + lint fix bbdad20 (U+00A0 escape in test regex). Checks rerun green. Intermittent vitest failure 'Cannot read properties of undefined (reading "config")' seen by the merger and reproduced 3 times right after `npm run check`, then 11 consecutive passes; cause unknown, no leftover files. Watch in CI; /diagnosing-bugs if it returns.
