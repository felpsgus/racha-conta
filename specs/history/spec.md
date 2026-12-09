---
title: Histórico de rachas
status: released
created: 2026-12-09
updated: 2026-12-09
---

## Problem Statement

After the bill is paid, nobody remembers how much each person owed, and redoing the split from memory is error-prone. The app forgets everything on reload.

## Solution

Below the result, a "Salvar no histórico" button stores the current racha on the device. A "Histórico" list shows the saved rachas, most recent first: when, the total, how many people and what each paid. Tapping an item puts its values back in the calculator; each item can be deleted, and the whole history can be cleared after a confirmation. Only the 50 most recent are kept. Nothing leaves the device.

## User Stories

1. As the person paying, I want to save a racha with one tap, so that I can show later what everyone owed.
2. As the person paying, I want to see past rachas with date, total and shares, so that I can settle doubts the next day.
3. As the person paying, I want to reopen a past racha in the calculator, so that I can adjust it (e.g. someone left early).
4. As the person paying, I want to delete one racha or clear them all, so that I control what stays on my phone.
5. As anyone, I want the app to keep working when the browser blocks storage, and to tell me when a change was not saved.

## Acceptance Criteria

An **entrada** (history entry) stores only: `id` (random UUID, the identity), `savedAt` (ISO 8601, display only, may repeat), `bill` (cents), `tipPercent` (hundredths of a percent) and `people`. Tip, total and shares are always recomputed with the split module, never stored. The history is the stored array in its order, newest first; it is never re-sorted by `savedAt`.

- **AC-1.** With all three fields valid, a "Salvar no histórico" button shows after the result area (never inside it); with any field empty or invalid it is not shown. Pressing it adds the current racha at the top of the history, stores it, and the status says "Salvo no histórico.". The button then has `aria-disabled="true"`, keeps focus and does nothing when pressed, until any field changes by typing or by reopen (AC-10); then it is enabled again and the status is cleared.
- **AC-2.** Each history item reads: date and time in pt-BR with a 2-digit year, total, people and shares. Example for R$ 100,00, 10%, 3 pessoas saved on 08/12/2026 at 21:40 (São Paulo time): "08/12/26, 21:40 · R$ 110,00 · 3 pessoas · 2 × R$ 36,67, 1 × R$ 36,66"; for 1 pessoa: "… · 1 pessoa · 1 × R$ 110,00". The date uses the device time zone.
- **AC-3.** The history keeps at most 50 entries: saving the 51st removes the oldest; on load only the first 50 valid entries are kept.
- **AC-4.** The history survives a reload: it is stored as a JSON array under the `racha-conta:v1` key and listed again on open.
- **AC-5.** Stored data is untrusted on load: invalid JSON or a value that is not an array gives an empty history; entries with a missing or wrong-typed field, a duplicate `id`, an unparseable `savedAt`, or a value outside the split ranges (bill 1–9 999 999, tipPercent 0–10 000, people 1–100, integers) are dropped and the valid ones kept in stored order. Dropped entries disappear from storage at the next successful write (intended).
- **AC-6.** Every write (save, delete, clear) first re-reads storage (AC-5 rules), applies the change and writes it back, so a change made in another tab is not lost. If storage is unavailable or refuses the write, the status shows "Não foi possível salvar neste navegador.", the list does not change, and the pressed button stays enabled for a retry with focus on it. When storage cannot be read on open, the history starts empty.
- **AC-7.** Storage module: with no `localStorage` at all, `load` returns the fallback and `save` returns `false` (accepted in the skeleton spec); `save` returns `false` and writes nothing when `JSON.stringify` throws (BigInt, circular objects) or returns no string (`undefined`, a function).
- **AC-8.** Each item has an "Apagar" button with the accessible name "Apagar racha de {data}, {total}" (e.g. "Apagar racha de 08/12/26, 21:40, R$ 110,00"); it removes exactly that entry (by `id`) from the list and storage without confirmation, and the status says "Racha apagado.". Focus moves to the "Apagar" of the item below, else the one above, else the "Histórico" heading.
- **AC-9.** With at least one item, a "Limpar histórico" button shows below the list. It asks "Apagar todo o histórico?" (native confirm); OK empties the list and storage, the status says "Histórico apagado." and focus moves to the "Histórico" heading; Cancel changes nothing.
- **AC-10.** Activating an item (its text is a button, with the visually hidden suffix "Abrir no cálculo") fills conta, gorjeta and pessoas as a person would type them (conta with comma and two decimals: `100,00`, `0,05`; gorjeta without trailing zeros: `10`, `12,5`; pessoas: `3`), clears field errors and the status, renders the result at once and sends one announcement as in split AC-8, enables the save button (saving again creates a new entry), and moves focus to the conta field.
- **AC-11.** With no items, the history shows "Nenhum racha salvo ainda." and no "Limpar histórico" button.
- **AC-12.** No axe violations (WCAG 2.2 AA) at 360 px with an empty history, with items, and with the save status shown; every history button is at least 44 px tall and reachable by Tab; no horizontal scroll at 320 px with 50 items.

## Non-functional Requirements

- Performance: rendering 50 items takes no visible time (plain DOM, no virtualisation).
- Availability and failure: storage failures never break the calculator (AC-6, AC-7).
- Accessibility: WCAG 2.2 AA (AC-12); one visible status region announces save, delete, clear and failures; focus rules in AC-1, AC-6, AC-8 to AC-10.

## Security and Privacy

- Data: bill, tip, people and a timestamp, stored only in this browser's `localStorage`; nothing is sent anywhere. Retention: the 50 most recent, until the user deletes them or clears site data.
- Access: anyone with the unlocked device and browser profile; no accounts.
- Input and abuse: stored JSON is untrusted (AC-5); rendered with `textContent` only.
- Secrets: none.

## Implementation Decisions

- **Split module**: export the range constants the parsers use, and a pure `toFieldText(entry)` next to the parsers (AC-10 strings); `parseX(toFieldText(e).x) === e.x` for every valid value. Parser behaviour unchanged.
- **History module** (pure): `validEntries(unknown) → Entry[]` (AC-5, AC-3 cap, ranges from the split constants), `add(entries, entry)` (top, cap 50), `remove(entries, id)`, item text and delete name built with the split and copy modules.
- **Storage module**: `save` returns `false` per AC-7; the rest unchanged. The key `racha-conta:v1` now holds the history array; no migration (nothing was stored before).
- **Copy module**: every new string (Copy table in `specs/history/design.md`) and a date formatter taking an optional `timeZone` for tests.
- **Screen module**: the save button and one visible status (`<p id="status" aria-live="polite">`, present and empty from load; not `role="status"`, which split/AC-8 forbids on the page) sit after `#result`, never inside it; `#result` and `#announcement` keep the split behaviour. Every write follows AC-6 and updates the list only after `save` returns `true`. Clear uses `window.confirm`. Ids from `crypto.randomUUID()`.

## Testing Decisions

- Vitest: history module (AC-2 text with `timeZone: 'America/Sao_Paulo'`, AC-3, AC-5), storage module (AC-7, asserting nothing was written), `toFieldText` round-trip (AC-10). U+00A0 normalised as in the split spec.
- Playwright against the built site with `timezoneId: 'America/Sao_Paulo'` and a fixed clock: AC-1, AC-4 (reload), AC-6 (storage made to throw via an init script; a second page writing between loads for the re-read), AC-8 to AC-12; 50 items seeded through an init script.

## Out of Scope

- Sync between devices, live update of another open tab's list (it refreshes on reload), export or sharing, naming or tagging rachas, search, undo after delete.
- Showing conta or gorjeta % in the item (stored, not displayed).
- Editing an entry in place (reopen and save again instead).
- Do not touch: the split rules (`src/split.ts` parser and math behaviour) and the behaviour in split AC-1 to AC-11.

## Open Questions

- none

## Changelog

- 2026-12-09: created. Includes the skeleton postmortem action (no-storage behaviour, `save(undefined)`/non-serialisable values, shape validation on load).
- 2026-12-09: /review-spec (product, architect, design). Human decided: date with 2-digit year; saving again after reopen allowed; delete and clear announced in the status; every write re-reads storage first (two tabs). Applied: `id` as identity, write-failure rule for delete and clear, save button and status outside `#result`, `toFieldText` next to the parsers, shared range constants, load cap at 50, invalid JSON, array order as truth, time zone fixed in tests, accessible delete name with total.
- 2026-12-09: approved by the human after /review-spec.
- 2026-12-09: in-progress (/implement-spec started).
- 2026-12-09: implementation clarification (ticket 03): the status is `<p id="status" aria-live="polite">` instead of `role="status"`, because split/AC-8 asserts no `role="status"` on the page. Same announcement behaviour; split tests unchanged.
- 2026-12-09: done. Four tickets merged; /code-review (standards + spec) findings fixed in 83d122d; /ui-evidence recorded in design.md (e787b59); /security-review no findings; /ponytail-review one 8-line note, not acted on. Tests: npm test 124, npm run e2e 33, all green.
- 2026-12-09: postmortem: behaviour decided in implementation, now part of this spec: any typing clears the status (failure included); a failed save keeps the list as shown; delete focus is by position in the re-read list; clear confirms before reading storage and a failed clear keeps focus on "Limpar histórico"; delete and clear leave the save button as it was; deleting an entry another tab already removed still says "Racha apagado." (untested).
- 2026-12-09: released (PR #3 merged by the human, 67a776c).
