---
title: Storage refuses non-JSON values; split exports ranges and toFieldText
spec: history
status: ready-for-agent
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
