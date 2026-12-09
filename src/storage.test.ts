import { describe, expect, it, vi } from "vitest";
import { APP_KEY, load, save } from "./storage";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

it("uses racha-conta:v1 as the app key (skeleton/AC-2)", () => {
  expect(APP_KEY).toBe("racha-conta:v1");
});

describe("load", () => {
  it("returns the stored JSON value (skeleton/AC-2)", () => {
    const storage = memoryStorage({ [APP_KEY]: '{"bills":[1,2]}' });
    expect(load(APP_KEY, null, storage)).toEqual({ bills: [1, 2] });
  });

  it("returns the fallback when the key is missing (skeleton/AC-2)", () => {
    expect(load(APP_KEY, { bills: [] }, memoryStorage())).toEqual({
      bills: [],
    });
  });

  it("returns the fallback when the stored value is invalid JSON (skeleton/AC-2)", () => {
    const storage = memoryStorage({ [APP_KEY]: "{not json" });
    expect(load(APP_KEY, "fallback", storage)).toBe("fallback");
  });

  it("returns the fallback when storage throws on read (skeleton/AC-2)", () => {
    const storage = {
      ...memoryStorage(),
      getItem: () => {
        throw new DOMException("blocked", "SecurityError");
      },
    };
    expect(load(APP_KEY, "fallback", storage)).toBe("fallback");
  });

  // Spec gap: no AC says what happens when no storage exists at all.
  // Chosen: treated as storage that throws, so load returns the fallback.
  it("returns the fallback when no localStorage exists and none is passed (skeleton/AC-2)", () => {
    vi.stubGlobal("localStorage", undefined);
    try {
      expect(load(APP_KEY, "fallback")).toBe("fallback");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("save", () => {
  it("stores the value as JSON and returns true (skeleton/AC-3)", () => {
    const storage = memoryStorage();
    expect(save(APP_KEY, { bills: [150] }, storage)).toBe(true);
    expect(storage.data.get(APP_KEY)).toBe('{"bills":[150]}');
  });

  it("returns false without throwing when storage throws on write (skeleton/AC-3)", () => {
    const storage = {
      ...memoryStorage(),
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
    };
    expect(save(APP_KEY, { bills: [150] }, storage)).toBe(false);
    expect(storage.data.has(APP_KEY)).toBe(false);
  });

  // Spec gap: same choice as load; no storage at all counts as a failed write.
  it("returns false when no localStorage exists and none is passed (skeleton/AC-3)", () => {
    vi.stubGlobal("localStorage", undefined);
    try {
      expect(save(APP_KEY, 1)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
