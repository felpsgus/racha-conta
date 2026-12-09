---
title: Storage refuses non-JSON values; split exports ranges and toFieldText
spec: history
status: done
blocked_by: none
acs: AC-7, AC-10
---

## What to build

Per the spec's Implementation Decisions: the storage module's `save` returns `false` and writes nothing when `JSON.stringify` throws or returns no string; the split module exports the range constants its parsers already use (no behaviour change) and a pure `toFieldText(entry)` giving the AC-10 strings. No screen changes.

## Acceptance criteria

- [ ] AC-7: Vitest tests citing `history/AC-7`: no `localStorage` → `load` fallback, `save` false; `save` of `undefined`, a function, a BigInt and a circular object → false and nothing written (assert the stub stayed empty).
- [ ] AC-10: Vitest tests citing `history/AC-10`: `toFieldText` gives `100,00`, `0,05`, `10`, `12,5`, `3` for the spec examples, and `parseBill/parseTipPercent/parsePeople` of each result returns the original value (range boundaries included).
- [ ] Existing `skeleton/*` and `split/*` tests still pass unchanged.

## Comments

- 2026-12-09 implementer (feature/history-01): `save` returns false and writes nothing when `JSON.stringify` throws or gives no string; split exports `BILL_MIN/MAX`, `TIP_MIN/MAX`, `PEOPLE_MIN/MAX` (parsers now use them, same values) and `toFieldText({ bill, tipPercent, people })`. Tests: `src/storage.test.ts` (history/AC-7), `src/split.test.ts` (history/AC-10, boundaries included). Results: `npm run check` ok; `npm test` 82/82; `npm run e2e` 14/14; sdlc tests 9/9; `sdlc.mjs lint` ok. No vitest "config" error seen. Spec gap: conta text at the top of the range has no thousands separator (`99999,99`) because the parser rejects `99.999,99`; chosen for the round-trip rule.
- 2026-12-09 (main session): fast-forwarded to a5ada1a; checks rerun green (82 unit, 14 e2e). `99999,99` written without thousands separator is intended (the parser rejects separators).
