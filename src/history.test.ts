import { describe, expect, it } from "vitest";
import {
  add,
  deleteName,
  itemText,
  remove,
  validEntries,
  type Entry,
} from "./history";

// Intl writes U+00A0 between "R$" and the amount; compare with plain spaces.
const plain = (text: string) => text.replace(/\u00a0/g, " ");
const tz = "America/Sao_Paulo";

// 08/12/2026 21:40 in São Paulo (UTC-3).
const entry = (over: Partial<Entry> = {}): Entry => ({
  id: "a",
  savedAt: "2026-12-09T00:40:00.000Z",
  bill: 10000,
  tipPercent: 1000,
  people: 3,
  ...over,
});

describe("history", () => {
  it("history/AC-2: item text for R$ 100,00, 10%, 3 pessoas", () => {
    expect(plain(itemText(entry(), tz))).toBe(
      "08/12/26, 21:40 · R$ 110,00 · 3 pessoas · 2 × R$ 36,67, 1 × R$ 36,66",
    );
  });

  it("history/AC-2: item text for 1 pessoa", () => {
    expect(plain(itemText(entry({ people: 1 }), tz))).toBe(
      "08/12/26, 21:40 · R$ 110,00 · 1 pessoa · 1 × R$ 110,00",
    );
  });

  it("history/AC-3: add puts the new entry at the top", () => {
    const old = entry({ id: "old" });
    const fresh = entry({ id: "new" });
    expect(add([old], fresh)).toEqual([fresh, old]);
  });

  it("history/AC-3: adding the 51st entry drops the oldest", () => {
    const fifty = Array.from({ length: 50 }, (_, i) => entry({ id: `e${i}` }));
    const result = add(fifty, entry({ id: "new" }));
    expect(result).toHaveLength(50);
    expect(result[0].id).toBe("new");
    expect(result[49].id).toBe("e48");
  });

  it("history/AC-3: on load only the first 50 valid entries are kept", () => {
    const sixty = Array.from({ length: 60 }, (_, i) => entry({ id: `e${i}` }));
    const result = validEntries(sixty);
    expect(result).toHaveLength(50);
    expect(result[0].id).toBe("e0");
    expect(result[49].id).toBe("e49");
  });

  it("history/AC-3: the load cap counts valid entries only", () => {
    const stored = [
      { id: "bad" },
      ...Array.from({ length: 50 }, (_, i) => entry({ id: `e${i}` })),
    ];
    expect(validEntries(stored)).toHaveLength(50);
  });

  it.each([null, undefined, {}, "[]", 42, true])(
    "history/AC-5: a stored value that is not an array (%j) gives an empty history",
    (stored) => {
      expect(validEntries(stored)).toEqual([]);
    },
  );

  it.each([
    ["not an object", 42],
    ["null", null],
    ["an array", []],
    [
      "missing id",
      {
        savedAt: "2026-12-09T00:40:00.000Z",
        bill: 10000,
        tipPercent: 1000,
        people: 3,
      },
    ],
    ["id not a string", { ...entry(), id: 7 }],
    ["empty id", { ...entry(), id: "" }],
    ["missing savedAt", { id: "x", bill: 10000, tipPercent: 1000, people: 3 }],
    ["savedAt not a string", { ...entry(), savedAt: 1765240800000 }],
    ["unparseable savedAt", { ...entry(), savedAt: "ontem" }],
    [
      "missing bill",
      {
        id: "x",
        savedAt: "2026-12-09T00:40:00.000Z",
        tipPercent: 1000,
        people: 3,
      },
    ],
    ["bill as a string", { ...entry(), bill: "10000" }],
    ["bill 0", { ...entry(), bill: 0 }],
    ["bill 10 000 000", { ...entry(), bill: 10000000 }],
    ["bill not an integer", { ...entry(), bill: 100.5 }],
    ["bill NaN", { ...entry(), bill: NaN }],
    [
      "missing tipPercent",
      { id: "x", savedAt: "2026-12-09T00:40:00.000Z", bill: 10000, people: 3 },
    ],
    ["tipPercent -1", { ...entry(), tipPercent: -1 }],
    ["tipPercent 10 001", { ...entry(), tipPercent: 10001 }],
    ["tipPercent not an integer", { ...entry(), tipPercent: 12.5 }],
    [
      "missing people",
      {
        id: "x",
        savedAt: "2026-12-09T00:40:00.000Z",
        bill: 10000,
        tipPercent: 1000,
      },
    ],
    ["people 0", { ...entry(), people: 0 }],
    ["people 101", { ...entry(), people: 101 }],
    ["people not an integer", { ...entry(), people: 2.5 }],
  ])("history/AC-5: an entry with %s is dropped", (_, bad) => {
    const before = entry({ id: "before" });
    const after = entry({ id: "after" });
    expect(validEntries([before, bad, after])).toEqual([before, after]);
  });

  it("history/AC-5: range boundaries are kept", () => {
    const low = entry({ id: "low", bill: 1, tipPercent: 0, people: 1 });
    const high = entry({
      id: "high",
      bill: 9999999,
      tipPercent: 10000,
      people: 100,
    });
    expect(validEntries([low, high])).toEqual([low, high]);
  });

  it("history/AC-5: a duplicate id is dropped, the first one kept", () => {
    const first = entry({ id: "same", people: 2 });
    const dup = entry({ id: "same", people: 4 });
    const other = entry({ id: "other" });
    expect(validEntries([first, dup, other])).toEqual([first, other]);
  });

  it("history/AC-5: valid entries keep stored order, not savedAt order", () => {
    const older = entry({ id: "older", savedAt: "2026-01-01T12:00:00.000Z" });
    const newer = entry({ id: "newer", savedAt: "2026-12-01T12:00:00.000Z" });
    expect(validEntries([older, newer])).toEqual([older, newer]);
  });

  it("history/AC-5: extra stored fields are not kept", () => {
    expect(validEntries([{ ...entry(), total: 999, note: "x" }])).toEqual([
      entry(),
    ]);
  });

  it("history/AC-8: delete button name has date and total", () => {
    expect(plain(deleteName(entry(), tz))).toBe(
      "Apagar racha de 08/12/26, 21:40, R$ 110,00",
    );
  });

  it("history/AC-8: remove drops only the entry with that id, even with the same savedAt", () => {
    const a = entry({ id: "a" });
    const b = entry({ id: "b" });
    const c = entry({ id: "c" });
    expect(remove([a, b, c], "b")).toEqual([a, c]);
  });

  it("history/AC-8: remove of an unknown id changes nothing", () => {
    const a = entry({ id: "a" });
    expect(remove([a], "x")).toEqual([a]);
  });
});
