---
title: Design for Calcular o racha
spec: split
---

## Screens and states

One screen. No loading or disabled states: everything is local and instant.

| Screen / component | State | What the user sees | Copy | AC | Verified by |
|---|---|---|---|---|---|
| Racha | empty (on open) | Heading, three fields (Gorjeta shows 10), tear line, hint in result area | hint | AC-5 | e2e + `evidence/empty-360.png` |
| Racha | partial | Some fields filled, others empty; hint stays, no errors | hint | AC-5, AC-7 | e2e |
| Racha | filled, even split | Gorjeta and Total rows, one share line | "Cada um paga R$ 25,00" | AC-5, AC-6 | e2e + `evidence/even-360.png` |
| Racha | filled, uneven split | Two share lines in amount order, both in the share style | "2 pessoas pagam R$ 36,67" / "1 pessoa paga R$ 36,66" | AC-6 | e2e + `evidence/uneven-360.png` |
| Racha | one person | One share line | "1 pessoa paga R$ 110,00" | AC-6 | e2e |
| Racha | typing an invalid value | Result back to hint, no error yet | hint | AC-5, AC-7 | e2e |
| Racha | field error (after blur) | Message under the field in `color-danger`, field border `color-danger`, result shows hint | AC-7 messages | AC-7 | e2e + `evidence/error-360.png` |
| Racha | focus | 2 px `color-primary` outline on the focused input | — | AC-11 | `evidence/focus-360.png` |
| Racha | long amount | R$ 99.999,99, 100%, 1 pessoa fits without horizontal scroll | "1 pessoa paga R$ 199.999,98" | AC-10 | e2e + `evidence/long-320.png` |

## Copy

All strings live in the copy module.

| Where | Text |
|---|---|
| `<title>` and heading | Racha Conta |
| Labels | Valor da conta · Gorjeta (%) · Pessoas |
| Placeholders | none |
| Result rows | Gorjeta · Total |
| Hint | Preencha a conta, a gorjeta e o número de pessoas. |
| Share lines | Cada um paga {valor} · 1 pessoa paga {valor} · {n} pessoas pagam {valor} |
| Format errors | Use só números, com até 2 casas decimais. · Use só números inteiros. |
| Range errors | Informe um valor entre R$ 0,01 e R$ 99.999,99. · Informe uma gorjeta entre 0% e 100%. · Informe de 1 a 100 pessoas. |
| Announcement (hidden) | Gorjeta {valor}, total {valor}. {share lines joined by ", "}. |

## Reference

Bar-tab look from `docs/design/system.md`, chosen by the human from this sketch (numbers corrected: R$ 110,00 / 3 gives 2 × 36,67 and 1 × 36,66):

```
┌────────────────────────┐
│ Racha Conta            │
│ Valor da conta         │
│ [ 100,00             ] │
│ Gorjeta (%)            │
│ [ 10                 ] │
│ Pessoas                │
│ [ 3                  ] │
│ - - - - - - - - - - -  │  tear line
│ Gorjeta     R$  10,00  │
│ Total       R$ 110,00  │
│ 2 pessoas pagam        │
│             R$  36,67  │  share style (large, green)
│ 1 pessoa paga          │
│             R$  36,66  │  share style
└────────────────────────┘
```

Components: Field and Result from the design system.

## Interaction and accessibility

- Keyboard path and focus after each action: Tab order conta → gorjeta → pessoas; focus stays in the field being typed; Enter does nothing (AC-9).
- What a screen reader announces on errors and on success: an error is announced when it appears on blur (polite live region) and again via `aria-describedby` when the field is focused; the result is announced once, 500 ms after typing stops, from a visually hidden live region (AC-8).
- Double submit, back, leaving with unsaved changes: nothing to submit or lose; values are not kept on reload (history spec).

## Evidence

Captured 2026-12-08 at `5d22205` (app code as of `1573f55`) with `evidence/capture.mjs` (Playwright, Chromium, built site via `vite preview`). Each image was looked at by the main session. axe (WCAG 2.2 AA tags) and horizontal-scroll results per capture in `evidence/axe.json`: zero violations and no horizontal scroll in all 12.

| State | File | Result |
|---|---|---|
| empty | `evidence/racha-empty-360.png` | ok: gorjeta 10, hint naming the three fields |
| partial | `evidence/racha-partial-360.png` | ok: conta 100 only, hint, no errors |
| filled, even | `evidence/racha-even-360.png`, `evidence/racha-even-1280.png` | ok: 100 + 10% / 4 → "Cada um paga R$ 27,50"; at 1280 the column is centred at 28rem. Note: the Copy column above shows R$ 25,00, the AC-6 example for a total of R$ 100,00, not this input |
| filled, uneven | `evidence/racha-uneven-360.png` | ok: "2 pessoas pagam R$ 36,67" then "1 pessoa paga R$ 36,66", both in the share style |
| one person | `evidence/racha-one-person-360.png` | ok: "1 pessoa paga R$ 110,00" |
| typing an invalid value | `evidence/racha-typing-invalid-360.png` | ok: "abc" in conta while focused, no error, hint |
| field error | `evidence/racha-error-format-360.png`, `evidence/racha-error-range-360.png` | ok: format message under conta after Tab; range message "Informe de 1 a 100 pessoas." under pessoas; red border and text |
| focus | `evidence/racha-focus-360.png` | ok: 2 px `#1F5E3B` outline on the focused input |
| long amount | `evidence/racha-long-320.png`, `evidence/racha-long-99-320.png` | ok: "1 pessoa paga R$ 199.999,98"; with 99 pessoas "18 pessoas pagam R$ 2.020,21" / "81 pessoas pagam R$ 2.020,20"; at 320 px the share amount wraps under its label, as in the sketch |

Keyboard (`evidence/keyboard.json`): Tab order conta → gorjeta → pessoas → body, each input with a visible `2px solid rgb(31, 94, 59)` outline; Enter in conta keeps the URL, the value and focus.

Not proven by screenshots: what a screen reader actually says. The live-region contents and timing are covered by the `split/AC-7` and `split/AC-8` e2e tests; no real screen reader was run.
