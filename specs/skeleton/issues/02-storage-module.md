---
title: Storage module (load/save) that never throws
spec: skeleton
status: ready-for-agent
blocked_by: 01
acs: AC-2, AC-3
---

## What to build

A storage module in `src/` with `load(key, fallback, storage?)` and `save(key, value, storage?)`, `storage` defaulting to `localStorage`, and the app key `racha-conta:v1` exported. Not wired to the page yet (spec Out of Scope). Tested with Vitest in the node environment using small `Storage` stubs, no jsdom.

## Acceptance criteria

- [ ] AC-2: Vitest tests cite `skeleton/AC-2`: stored value returned; `fallback` returned for missing key, invalid JSON, and a stub whose `getItem` throws.
- [ ] AC-3: Vitest tests cite `skeleton/AC-3`: `save` stores JSON and returns `true`; returns `false` without throwing when `setItem` throws.

## Comments
