---
title: Racha screen (fields, live result, errors, announcement, bar-tab style)
spec: split
status: done
blocked_by: 01, 02
acs: AC-4, AC-5, AC-6, AC-7, AC-8, AC-9, AC-10, AC-11
---

## What to build

The thin screen module and CSS over the split and copy modules from ticket 01: three fields, tear line, result area, hidden live region, per `specs/split/design.md` (states and copy) and `docs/design/system.md` (tokens, type, focus, 44 px targets, 320 px). `input` updates the result synchronously; `blur` shows errors; 500 ms debounce feeds the hidden announcement; Enter does nothing. Render with `textContent` only. Replace the AC tests of the skeleton page only if they break; keep `skeleton/AC-1` and `skeleton/AC-5` passing.

## Acceptance criteria

- [ ] AC-4: Playwright test citing `split/AC-4`: gorjeta starts at 10.
- [ ] AC-5: Playwright test citing `split/AC-5`: hint on open and with a field empty or invalid; result updates while typing.
- [ ] AC-6: Playwright test citing `split/AC-6`: 110,00 at 10% / 3 shows Gorjeta, Total and both share lines in order.
- [ ] AC-7: Playwright test citing `split/AC-7`: no error while typing, error after blur with `aria-invalid` and `aria-describedby`, format vs range message, error gone on first valid input, empty never errors.
- [ ] AC-8: Playwright test citing `split/AC-8` using the clock: hidden region updates 500 ms after the last input, restarts on new input; visible result has no `aria-live`.
- [ ] AC-9: Playwright test citing `split/AC-9`: Enter keeps URL, values and focus.
- [ ] AC-10: Playwright test citing `split/AC-10`: no horizontal scroll at 320 px for both long cases; inputs ≥ 44 px tall.
- [ ] AC-11: Playwright test citing `split/AC-11`: axe clean at 360 px in empty, filled and error states.

## Comments

- 2026-12-08 (implementer, `feature/split-03`): `index.html` (three fields, tear line, `#result`, hidden `#announcement`; no `<form>`), `src/main.ts` (labels/hint/rows from `copy`, `textContent` only, `input` → synchronous render + 500 ms debounce, `blur` → error), `src/style.css` (system.md tokens). Tests `e2e/split.spec.ts`, one per AC (`split/AC-4`..`split/AC-11`; AC-10 for 1 and 99 pessoas, AC-11 for empty/filled/error). check, test 70/70, build, e2e 14/14 (incl. skeleton/AC-1, skeleton/AC-5), sdlc tests 9/9, lint ok. The vitest 'config' error did not occur. Spec gaps: (1) while an error is shown and the user types another invalid value, the old message stays until the next blur (AC-7 forbids new errors while typing); (2) the hidden region starts empty on open (announces only after an input); (3) system.md lists Result as `<output aria-live="polite">`, which contradicts AC-8: built as a plain `<div>` without live semantics, system.md inventory should be updated. `<title>`/`<h1>` stay literal in `index.html` (skeleton), duplicating `copy.title`.
- 2026-12-08 (main session): merged in aecd189; checks rerun green (70 unit, 14 e2e).
