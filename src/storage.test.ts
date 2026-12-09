import { afterEach, describe, expect, it, vi } from "vitest";
import { APP_KEY, load, save } from "./storage";

afterEach(() => vi.unstubAllGlobals());

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

it("skeleton/AC-2: uses racha-conta:v1 as the app key", () => {
  expect(APP_KEY).toBe("racha-conta:v1");
});

describe("load", () => {
  it("skeleton/AC-2: returns the stored JSON value", () => {
    const storage = memoryStorage({ [APP_KEY]: '{"bills":[1,2]}' });
    expect(load(APP_KEY, null, storage)).toEqual({ bills: [1, 2] });
  });

  it("skeleton/AC-2: returns the fallback when the key is missing", () => {
    expect(load(APP_KEY, { bills: [] }, memoryStorage())).toEqual({
      bills: [],
    });
  });

  it("skeleton/AC-2: returns the fallback when the stored value is invalid JSON", () => {
    const storage = memoryStorage({ [APP_KEY]: "{not json" });
    expect(load(APP_KEY, "fallback", storage)).toBe("fallback");
  });

  it("skeleton/AC-2: returns the fallback when storage throws on read", () => {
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
  it("skeleton/AC-2: returns the fallback when no localStorage exists and none is passed", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(load(APP_KEY, "fallback")).toBe("fallback");
  });
});

describe("save", () => {
  it("skeleton/AC-3: stores the value as JSON and returns true", () => {
    const storage = memoryStorage();
    expect(save(APP_KEY, { bills: [150] }, storage)).toBe(true);
    expect(storage.data.get(APP_KEY)).toBe('{"bills":[150]}');
  });

  it("skeleton/AC-3: returns false without throwing when storage throws on write", () => {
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
  it("skeleton/AC-3: returns false when no localStorage exists and none is passed", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(save(APP_KEY, 1)).toBe(false);
  });
});

describe("history/AC-7: storage refuses what it cannot store", () => {
  it("history/AC-7: with no localStorage, load returns the fallback and save returns false", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(load(APP_KEY, [])).toEqual([]);
    expect(save(APP_KEY, [])).toBe(false);
  });

  const circular: Record<string, unknown> = {};
  circular.self = circular;

  it.each([
    ["undefined", undefined],
    ["a function", () => 1],
    ["a BigInt", 10n],
    ["a circular object", circular],
  ])(
    "history/AC-7: save of %s returns false and writes nothing",
    (_, value) => {
      const storage = memoryStorage();
      expect(save(APP_KEY, value, storage)).toBe(false);
      expect(storage.data.size).toBe(0);
    },
  );
});
