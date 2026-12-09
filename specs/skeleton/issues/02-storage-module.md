---
title: Storage module (load/save) that never throws
spec: skeleton
status: done
blocked_by: 01
acs: AC-2, AC-3
---

## What to build

A storage module in `src/` with `load(key, fallback, storage?)` and `save(key, value, storage?)`, `storage` defaulting to `localStorage`, and the app key `racha-conta:v1` exported. Not wired to the page yet (spec Out of Scope). Tested with Vitest in the node environment using small `Storage` stubs, no jsdom.

## Acceptance criteria

- [ ] AC-2: Vitest tests cite `skeleton/AC-2`: stored value returned; `fallback` returned for missing key, invalid JSON, and a stub whose `getItem` throws.
- [ ] AC-3: Vitest tests cite `skeleton/AC-3`: `save` stores JSON and returns `true`; returns `false` without throwing when `setItem` throws.

## Comments
- 2026-12-08 implementer (feature/skeleton-02): `src/storage.ts` exports `APP_KEY` (`racha-conta:v1`), `load`, `save`; `storage` is optional and `localStorage` is read inside the try, so nothing throws at import or call time in node. Tests in `src/storage.test.ts` (9): AC-2 key, stored value, missing key, invalid JSON, throwing `getItem`; AC-3 JSON written + true, throwing `setItem` -> false and nothing stored. Removed `passWithNoTests`. Spec gap: no AC covers "no storage exists at all"; chosen load -> fallback, save -> false (same as a throwing storage), pinned by two tests. `save` of a non-serialisable value (BigInt, cycle) also returns false; `save(key, undefined)` is untested and not specified.
- 2026-12-08 (main session): merged in 2b1667c; checks rerun locally on Windows, all green.
