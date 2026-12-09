---
title: Design for Histórico de rachas
spec: history
---

## Screens and states

Same screen as the calculator; the save button, the status and the history section sit after the result. Bar-tab look from `docs/design/system.md`.

| Screen / component | State | What the user sees | Copy | AC | Verified by |
|---|---|---|---|---|---|
| Save | hidden | No button while any field is empty or invalid; status empty | — | AC-1 | e2e |
| Save | ready | Full-width primary button after the share lines | "Salvar no histórico" | AC-1 | e2e + `evidence/historico-ready-360.png` |
| Save | saved | Button `aria-disabled` (muted look, keeps focus), status line under it | "Salvo no histórico." | AC-1 | e2e + `evidence/historico-saved-360.png` |
| Save | ready again after edit or reopen | Button enabled, status empty | — | AC-1, AC-10 | e2e |
| Save | failed | Status text in `color-danger` (the text carries the meaning, not the color); button stays enabled | "Não foi possível salvar neste navegador." | AC-6 | e2e + `evidence/historico-failed-360.png` |
| Histórico | empty | Heading, empty-state line, no clear button | "Nenhum racha salvo ainda." | AC-11 | e2e + `evidence/historico-empty-360.png` |
| Histórico | one item | One row; deleting it moves focus to the heading | AC-2 text | AC-8 | e2e |
| Histórico | with items | `<ul>`, newest first; each `<li>`: item button (reopens) + "Apagar"; "Limpar histórico" below | AC-2 text | AC-2, AC-8, AC-9 | e2e + `evidence/historico-items-360.png` |
| Histórico | after delete / clear | Status line | "Racha apagado." / "Histórico apagado." | AC-8, AC-9 | e2e |
| Histórico | 50 items at 320 px | Long list, no horizontal scroll; text wraps (`overflow-wrap: anywhere`) | — | AC-3, AC-12 | e2e + `evidence/historico-50-320.png` |
| Histórico | storage unreadable on open | Same as empty | "Nenhum racha salvo ainda." | AC-6 | e2e |
| Histórico | after reopen | Fields filled, result shown, focus in conta | — | AC-10 | e2e |
| Histórico | clear confirm | Native confirm dialog | "Apagar todo o histórico?" | AC-9 | e2e (Playwright dialog handler; no screenshot possible) |
| Buttons | focus | 2 px `color-primary` outline on save, item, Apagar, Limpar | — | AC-12 | `evidence/historico-focus-360.png` |

## Copy

All strings live in the copy module; this table mirrors it.

| Where | Text |
|---|---|
| Save button | Salvar no histórico |
| Status | Salvo no histórico. · Racha apagado. · Histórico apagado. · Não foi possível salvar neste navegador. |
| Section heading (`h2`, `tabindex="-1"`) | Histórico |
| Empty state | Nenhum racha salvo ainda. |
| Item | 08/12/26, 21:40 · R$ 110,00 · 3 pessoas · 2 × R$ 36,67, 1 × R$ 36,66 (1 pessoa: "1 pessoa · 1 × R$ 110,00") |
| Item hidden suffix | Abrir no cálculo |
| Delete button | Apagar (accessible name "Apagar racha de 08/12/26, 21:40, R$ 110,00") |
| Clear button | Limpar histórico |
| Clear confirm | Apagar todo o histórico? |

## Reference

```
│ 2 pessoas pagam   R$ 36,67 │
│ 1 pessoa paga     R$ 36,66 │
│ [ Salvar no histórico    ] │  primary, full width (after #result)
│ Salvo no histórico.        │  status (aria-live=polite)
│                            │
│ Histórico                  │  h2
│ ┌────────────────────────┐ │
│ │08/12/26, 21:40 ·       │ │  item button (reopen), amounts mono
│ │R$ 110,00 · 3 pessoas · │ │
│ │2 × R$ 36,67,           │ │
│ │1 × R$ 36,66            │ │
│ └────────────────────────┘ │
│              [ Apagar ]    │  secondary, same <li>
│ - - - - - - - - - - - - -  │  row separator (tear line)
│ [ Limpar histórico ]       │  secondary
```

Components: Field, Result and Announcement from the design system; new **Button** (primary: `color-primary` background, white text, 7.71:1; secondary: `color-primary` outline and text on `color-bg`, 7.16:1; `aria-disabled`: `color-border` background with `color-text`, no hover change; all ≥ 44 px tall, 2 px focus outline) and **Status** (visible `<p aria-live="polite">`; no `role="status"`, see split/AC-8) added to the inventory with this spec.

## Interaction and accessibility

- Keyboard path and focus after each action: Tab order save → each item (reopen, then Apagar) → Limpar histórico. After save, focus stays on the `aria-disabled` save button. After a failed write, focus stays on the pressed button. After delete and clear: AC-8, AC-9. After reopen: conta field (AC-10).
- What a screen reader announces: the status region (save, delete, clear, failure), immediately; the item button's name is its text plus "Abrir no cálculo"; delete names include date and total, so items saved in the same minute differ when totals differ.
- Double submit, back, leaving with unsaved changes: save is `aria-disabled` after one press until values change; nothing is lost on leaving, the history is already stored.

## Evidence

<!-- Filled by /ui-evidence: the files named above, plus axe.json for the AC-12 states and keyboard.json for the Tab order and focus targets after save, delete, clear and reopen. No real screen reader is run; say so. -->

Captured on integration/history at commit 83d122d with `specs/history/evidence/capture.mjs` (Playwright + axe against `vite preview`, São Paulo time zone, fixed clock 08/12/26 21:40). No real screen reader was run: the announcements are proven by the e2e tests and the `aria-live` markup, not by listening.

| Row | File | Result |
|---|---|---|
| Save hidden / Histórico empty | `evidence/historico-empty-360.png` | ok: no save button, "Nenhum racha salvo ainda.", no clear button |
| Save ready | `evidence/historico-ready-360.png` | ok: full-width primary button after the shares |
| Save saved | `evidence/historico-saved-360.png` | ok: muted `aria-disabled` button keeps focus, "Salvo no histórico." under it, item on top |
| Save failed | `evidence/historico-failed-360.png` | ok: message in `color-danger`, button enabled, list empty |
| Histórico with items | `evidence/historico-items-360.png` | ok: newest first, mono text wraps, "Apagar" right-aligned, "Limpar histórico" below |
| After delete | `evidence/historico-deleted-360.png` | ok: "Racha apagado.", focus on the next "Apagar" |
| After reopen | `evidence/historico-reopened-360.png` | ok: fields 50,00 / 10 / 2, result shown, focus in conta |
| 50 items at 320 px | `evidence/historico-50-320.png` | ok: no horizontal scroll, text wraps |
| Buttons focus | `evidence/historico-focus-360.png` | ok: 2 px `color-primary` outline on "Apagar" |
| Clear confirm | `evidence/keyboard.json` | ok: Cancel keeps 3 items and focus on "Limpar histórico"; OK empties the list and focuses the heading. Native dialog: no screenshot possible |
| axe, 9 states | `evidence/axe.json` | ok: 0 violations, no horizontal scroll in any state |
| Tab order | `evidence/keyboard.json` | ok: save → item → Apagar (×3) → Limpar, every one with the 2 px outline |

Notes, not mismatches: the heading, focused by code after a clear or last delete, shows the browser's default focus ring (it is not a control, so the 2 px rule does not cover it). The item button looks like plain text, as the History item row in the design system asks; nothing on screen says it reopens, only its accessible name does.
