# Design system

<!--
The single visual reference for this project. Keep it reviewed against the brief. The `design` reviewer checks
specs against this file and the `implementer` follows it. Change it deliberately: a Changelog line, and an ADR if
the change is hard to reverse (a new UI library, a rebrand).
-->

status: created

## Brief

- Subject: Racha Conta, splits a restaurant bill with tip among a group.
- Audience: one person in a group at a bar or restaurant, on a phone, often one-handed, in mixed lighting.
- Primary job of the interface: type bill, tip and people, and read how much each person pays at a glance.

## Principles

1. **A bar tab, not a dashboard.** The page looks like a printed tab (comanda): cream paper, dark ink, money in a monospaced face, a dashed tear line between what you type and what you pay.
2. **The answer is the biggest thing on screen.** What each person pays is larger than every input and label.
3. **No surprises with money.** Every amount shows `R$` with two decimals in pt-BR format; the parts always add up to the total, and the screen shows the total so anyone can check.
4. **Thumb first.** One column, large touch targets (at least 44 × 44 px), numeric keyboards on phones.

## Color

| Token | Hex | Use | Contrast on `color-bg` |
|---|---|---|---|
| `color-bg` | `#FAF6EE` | page background (paper) | — |
| `color-text` | `#1C1B18` | body text, amounts | 15.98:1 |
| `color-muted` | `#5C574D` | labels, hints, secondary amounts | 6.66:1 |
| `color-primary` | `#1F5E3B` | per-person amounts, primary actions, focus ring | 7.16:1 (white on it 7.71:1) |
| `color-danger` | `#A4262C` | field errors | 6.74:1 |
| `color-border` | `#8A8273` | input borders, tear line | 3.53:1 |

Contrast: text and interactive elements meet WCAG 2.2 AA (4.5:1 for text, 3:1 for large text and UI parts). Errors never rely on color alone: they carry text.

## Typography

System fonts only (no download).

| Role | Family | Size / line height | Weight |
|---|---|---|---|
| Body, labels | `system-ui, sans-serif` | 1rem / 1.5 | 400 |
| Heading | `system-ui, sans-serif` | 1.5rem / 1.2 | 700 |
| Inputs | `ui-monospace, Menlo, Consolas, monospace` | 1.25rem / 1.4 | 400 |
| Amounts (summary) | `ui-monospace, Menlo, Consolas, monospace`, `font-variant-numeric: tabular-nums` | 1rem / 1.5 | 400 |
| Amount each person pays | same as amounts | 1.75rem / 1.2 | 700, `color-primary` |

## Spacing and layout

- Spacing scale (px): 4, 8, 12, 16, 24, 32.
- One column, max width 28rem, centered, 16 px side padding. Mobile first; no breakpoints needed until a screen needs two columns.
- Labels above their field; amounts right-aligned with tabular numbers so the decimals line up.
- A dashed 1 px `color-border` line (the tear line) separates inputs from the result.

## Components

No component library (ADR 0001): native HTML elements styled with plain CSS.

| Component | Where it lives | Variants and states | Notes |
|---|---|---|---|
| Field | `<label>` + `<input>` + hint/error `<p>` | default, focus, invalid | `aria-invalid` and `aria-describedby` on error; money uses `inputmode="decimal"` |
| Result | `<div>` holding a `<dl>` (rows `dt`/`dd`, share rows `.share`) | empty (hint), filled | not a live region (split/AC-8) |
| Announcement | visually hidden `<p class="visually-hidden" aria-live="polite" aria-atomic="true">` | empty, sentence | fed 500 ms after the last input; reuse for any summary that changes while typing |
| Button | `<button type="button" class="button">` | primary (`color-primary` background, white text), `aria-disabled` (`color-border` background, `color-text`, keeps focus), secondary (`class="button secondary"`: `color-primary` outline and text on `color-bg`, auto width), focus | primary full width, at least 44 px tall, 2 px focus outline, no hover change |
| History item | `<button type="button" class="history-item">` holding the item text and a visually hidden suffix | default, focus | unstyled text button (mono, left-aligned, wraps with `overflow-wrap: anywhere`), at least 44 px tall, 2 px focus outline; reopens the entry |
| Status | visible `<p class="status" aria-live="polite">` after the save button, outside `#result` | empty, message, failed (`.failed`, `color-danger`; the text carries the meaning) | one region for save, delete, clear and failures; not `role="status"` because split/AC-8 forbids that role on the page |

## Voice and copy

- Tone: direct, informal pt-BR, short ("Cada um paga", "1 pessoa paga").
- Errors say what is wrong and the accepted range, e.g. "Informe um valor entre R$ 0,01 e R$ 99.999,99."
- Money is always formatted with `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Single source for interface copy: one copy module in `src/`.

## Interaction and accessibility floor

- Every action is reachable by keyboard, with a visible 2 px `color-primary` focus outline.
- Focus never moves on its own while typing; results announce politely.
- Motion respects `prefers-reduced-motion` (there is no motion today).
- Works down to 320 px wide.

## Changelog

- 2026-12-08: created (bar-tab look chosen by the human; written without `frontend-design`, not available in the session).
- 2026-12-08: Result is not a live region; added the visually hidden Announcement pattern (split spec AC-8).
- 2026-12-09: added Button (primary, `aria-disabled`) and Status (history spec).
- 2026-12-09: added the secondary Button and the History item (history ticket 04).
