---
title: Calcular o racha
status: released
created: 2026-12-08
updated: 2026-12-08
---

## Problem Statement

At the table, someone works out the split on a phone calculator: they forget the tip, round the cents wrong, and the parts do not add up to what the waiter charges.

## Solution

One screen: type the bill (conta), the tip percent (gorjeta, starts at 10%) and how many people (pessoas). As you type, the screen shows the tip, the total and what each person pays. When the total does not divide evenly, the leftover cents go one each to some people, so the parts add up exactly to the total; the screen groups people who pay the same.

## User Stories

1. As the person paying, I want to type the bill, tip and people and see each share immediately, so that the group can pay without a calculator.
2. As someone in the group, I want to see the tip and total next to the shares, so that I can check the math.
3. As the person typing, I want a clear message when a value is wrong, saying whether it is the format or the range, so that I can fix it without guessing.
4. As a screen reader user, I want the result read once when I pause typing, so that I am not flooded with every intermediate value.

## Acceptance Criteria

Amounts are integer cents. Worked examples are the expected values; tests use them, not a recomputation.

- **AC-1.** Tip is `bill × tipPercent / 100`, rounded half-up to the cent; total is `bill + tip`. Examples: R$ 100,00 at 10% → tip R$ 10,00, total R$ 110,00; R$ 33,33 at 12,5% → tip R$ 4,17 (4,16625), total R$ 37,50; R$ 0,05 at 10% → tip R$ 0,01 (0,005), total R$ 0,06; any bill at 0% → tip R$ 0,00; R$ 99.999,99 at 100% → total R$ 199.999,98.
- **AC-2.** Shares: each person pays `floor(total / people)` cents and `total mod people` of them pay 1 cent more, so shares always sum to the total. The result is a list of groups `{count, share}`, larger share first (which people pay the extra cent is not observable). Examples: R$ 110,00 / 3 → [2 × R$ 36,67, 1 × R$ 36,66]; R$ 100,00 / 4 → [4 × R$ 25,00]; R$ 0,06 / 7 → [6 × R$ 0,01, 1 × R$ 0,00].
- **AC-3.** Conta: after trimming spaces, a value made only of spaces is empty. Otherwise it must match digits with an optional `,` or `.` decimal part of 1 or 2 digits (`100`, `100,5`, `100,50`, `100.50`, `007` = R$ 7,00), else it is a **format error** (`100,`, `,50`, `1,2.3`, `1.234`, `1.234,56`, `-5`, `1e3`, `abc`, `10,555`). A well-formed value outside R$ 0,01 to R$ 99.999,99 (`0`, `0,00`, `100000`) is a **range error**.
- **AC-4.** Gorjeta (%): same format rule as conta, range 0 to 100 (`0`, `10`, `12,5`, `100` valid; `100,01` range error). Pessoas: whole digits only (`3,5`, `2.0`, `-1` format error), range 1 to 100 (`0`, `101` range error). Gorjeta starts filled with `10`.
- **AC-5.** On open, conta and pessoas are empty, gorjeta shows 10, and the result area shows "Preencha a conta, a gorjeta e o número de pessoas." Whenever any field is empty or invalid, the result area shows that hint instead of amounts. With all three valid, the result updates synchronously on every `input` event, without a button, showing a Gorjeta row, a Total row and the shares.
- **AC-6.** Share lines, in group order: all equal and pessoas > 1 → "Cada um paga R$ 25,00" (R$ 100,00 / 4); pessoas = 1 → "1 pessoa paga R$ 110,00"; uneven → "2 pessoas pagam R$ 36,67" then "1 pessoa paga R$ 36,66" (R$ 110,00 / 3); "6 pessoas pagam R$ 0,01" then "1 pessoa paga R$ 0,00" (R$ 0,06 / 7). Amounts use pt-BR currency format (`R$ 1.234,56`).
- **AC-7.** Errors show when the user leaves a non-empty invalid field (`blur`), never while typing in it, and disappear on the first `input` in that field (the next `blur` validates again and shows the current message). Messages: format error in conta or gorjeta → "Use só números, com até 2 casas decimais."; format error in pessoas → "Use só números inteiros."; range errors → "Informe um valor entre R$ 0,01 e R$ 99.999,99.", "Informe uma gorjeta entre 0% e 100%.", "Informe de 1 a 100 pessoas.". A field with an error has `aria-invalid="true"` and its message linked by `aria-describedby`; the message element is a polite live region. An empty field never shows an error.
- **AC-8.** The visible result is not a live region. A visually hidden polite, atomic live region receives the result as one sentence ("Gorjeta R$ 10,00, total R$ 110,00. 2 pessoas pagam R$ 36,67, 1 pessoa paga R$ 36,66.") or the hint, 500 ms after the last `input` event; typing again within 500 ms restarts the wait.
- **AC-9.** Pressing Enter in any field does not reload the page, change the URL, clear values or move focus.
- **AC-10.** At 320 px wide, the page has no horizontal scroll (`scrollWidth ≤ clientWidth`) with R$ 99.999,99, 100% and 1 pessoa, and with R$ 99.999,99, 100% and 99 pessoas; every input is at least 44 px tall.
- **AC-11.** No axe violations (WCAG 2.2 AA) at 360 px in three states: empty, filled with a result, and with a field error.

## Non-functional Requirements

- Performance: the visible result is computed synchronously in the `input` handler; the only timer is the AC-8 announcement.
- Availability and failure: no network or storage use in this spec.
- Accessibility: WCAG 2.2 AA (AC-7, AC-8, AC-10, AC-11); `lang="pt-BR"`; focus never moves on its own; visible focus outline per `docs/design/system.md`.

## Security and Privacy

- Data: none stored or sent; values live only in the page.
- Access: not applicable.
- Input and abuse: all three fields are untrusted text, parsed by strict rules (AC-3, AC-4); output written with `textContent`, never HTML.
- Secrets: none.

## Implementation Decisions

- **Split module** (pure): one parser for conta and gorjeta (trim → match `^\d+([.,]\d{1,2})?$` → integer built from the digit strings, `whole × 100 + decimals padded to 2`; never `parseFloat`/`Number` on decimals; range check after parsing), one for pessoas (`^\d+$`). Each returns a value or `empty` / `format` / `range`. Tip kept in hundredths of a percent; tip = `floor((bill × tipHundredths + 5000) / 10000)`. Returns tip, total and groups `[{count, share}]` larger first.
- **Copy module**: every interface string, the currency formatter (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`) and a pure `sharesText(groups)` producing the AC-6 lines and the AC-8 sentence. No pt-BR literal lives elsewhere in `src/`.
- **Screen module** (thin): wires `input` and `blur` events to the split and copy modules, renders with `textContent`, owns the AC-8 debounce. No `<form>` submission (Enter does nothing).
- Inputs are `type="text"` with `inputmode="decimal"` (conta, gorjeta) and `inputmode="numeric"` (pessoas), `autocomplete="off"`, so pt-BR commas work on every browser.
- Follows `docs/design/system.md` (bar-tab look) and `GLOSSARY.md` names; the conta field label is "Valor da conta".
- From the skeleton postmortem: add dev dependencies `@eslint/js` (put `js.configs.recommended` before `tseslint.configs.recommended`) and `@types/node`, referenced only from `playwright.config.ts` with `/// <reference types="node" />` (tsconfig `types` unchanged, so `src/` cannot use Node globals); Playwright gets `forbidOnly: !!process.env.CI` and `reuseExistingServer: !process.env.CI`.

## Testing Decisions

- Vitest: AC-1 to AC-4 parsing and math, and AC-6 `sharesText`, as table tests with the examples above. Normalise U+00A0 from `Intl` in assertions (both suites).
- Playwright against the built site: AC-4 default value, AC-5 to AC-10 (one uneven AC-6 case end to end), AC-11 with axe. AC-8 uses Playwright's clock to advance 500 ms.

## Out of Scope

- Saving or listing past splits (history spec); the storage module stays unused; values are not kept on reload.
- Reset/clear button, copying or sharing the result.
- Splitting by item, unequal shares, rounding up for the waiter, currencies other than BRL.
- Deploy to GitHub Pages.
- Do not touch: `src/storage.ts` behaviour.

## Open Questions

- none

## Changelog

- 2026-12-08: created.
- 2026-12-08: /review-spec (product, architect, design). Human decided: empty gorjeta is incomplete (hint names all three fields); errors on blur; separate format message; screen reader announcement after 500 ms. Applied: parse grammar and edge cases, integer parsing rule, groups + `sharesText` seam, Enter (AC-9), 320 px and touch target (AC-10), error live region, copy single source, postmortem dependency details.
- 2026-12-08: approved by the human after /review-spec.
- 2026-12-08: in-progress (tickets 01-03 written; /implement-spec next).
- 2026-12-08: Implementation Decision refined (ticket 02): `@types/node` is kept out of `src/` by a separate `tsconfig.node.json` for `e2e/` and configs, since Vite's types pull Node types into a shared program; goal unchanged, no AC change.
- 2026-12-08: AC-7 changed after code review (stale error text): any `input` hides the field's error, `blur` shows the current one. Human decided and approved the change in conversation; status stayed in-progress.
- 2026-12-08: done. Tickets 01-03 and code-review fixes merged (b423b5f); security review no findings; ponytail review removed a redundant node types reference. Checks green locally on Windows (71 unit, 14 e2e).
- 2026-12-09: released (PR #2 merged by the human, a91a084).
