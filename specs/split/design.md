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

<!-- Filled by /ui-evidence: the screenshot paths above, with viewport width, and what was checked by hand. -->
