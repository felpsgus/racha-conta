import { describe, expect, it } from "vitest";
import { parseBill, parsePeople, parseTipPercent, split } from "./split";

describe("parseTipPercent", () => {
  it.each([
    ["0", 0],
    ["10", 1000],
    ["12,5", 1250],
    ["100", 10000],
  ])(
    "split/AC-4: gorjeta %j is valid, %i hundredths of a percent",
    (text, value) => {
      expect(parseTipPercent(text)).toBe(value);
    },
  );

  it.each(["10,", ",5", "1.234", "-5", "1e3", "abc", "10,555"])(
    "split/AC-4: gorjeta %j is a format error (same rule as conta)",
    (text) => {
      expect(parseTipPercent(text)).toBe("format");
    },
  );

  it("split/AC-4: gorjeta 100,01 is a range error", () => {
    expect(parseTipPercent("100,01")).toBe("range");
  });

  it.each(["", "  "])("split/AC-4: gorjeta %j is empty", (text) => {
    expect(parseTipPercent(text)).toBe("empty");
  });
});

describe("parsePeople", () => {
  it.each([
    ["1", 1],
    ["3", 3],
    ["100", 100],
  ])("split/AC-4: pessoas %j is valid", (text, value) => {
    expect(parsePeople(text)).toBe(value);
  });

  it.each(["3,5", "2.0", "-1"])(
    "split/AC-4: pessoas %j is a format error",
    (text) => {
      expect(parsePeople(text)).toBe("format");
    },
  );

  it.each(["0", "101"])("split/AC-4: pessoas %j is a range error", (text) => {
    expect(parsePeople(text)).toBe("range");
  });

  it.each(["", "  "])("split/AC-4: pessoas %j is empty", (text) => {
    expect(parsePeople(text)).toBe("empty");
  });
});

describe("parseBill", () => {
  it.each([
    ["100", 10000],
    ["100,5", 10050],
    ["100,50", 10050],
    ["100.50", 10050],
    ["007", 700],
    [" 100 ", 10000],
    ["0,01", 1],
    ["99999,99", 9999999],
  ])("split/AC-3: %j is valid, %i cents", (text, cents) => {
    expect(parseBill(text)).toBe(cents);
  });

  it.each([
    "100,",
    ",50",
    "1,2.3",
    "1.234",
    "1.234,56",
    "-5",
    "1e3",
    "abc",
    "10,555",
  ])("split/AC-3: %j is a format error", (text) => {
    expect(parseBill(text)).toBe("format");
  });

  it.each(["0", "0,00", "100000"])(
    "split/AC-3: %j is a range error",
    (text) => {
      expect(parseBill(text)).toBe("range");
    },
  );

  it.each(["", "   "])("split/AC-3: %j is empty", (text) => {
    expect(parseBill(text)).toBe("empty");
  });
});

// Amounts in cents; tip percent in hundredths of a percent (12,5% = 1250).
describe("split", () => {
  it.each([
    { bill: 10000, tipPercent: 1000, tip: 1000, total: 11000 },
    { bill: 3333, tipPercent: 1250, tip: 417, total: 3750 },
    { bill: 5, tipPercent: 1000, tip: 1, total: 6 },
    { bill: 3333, tipPercent: 0, tip: 0, total: 3333 },
    { bill: 9999999, tipPercent: 0, tip: 0, total: 9999999 },
    { bill: 9999999, tipPercent: 10000, tip: 9999999, total: 19999998 },
  ])(
    "split/AC-1: bill $bill at $tipPercent hundredths % gives tip $tip and total $total",
    ({ bill, tipPercent, tip, total }) => {
      const result = split(bill, tipPercent, 1);
      expect(result.tip).toBe(tip);
      expect(result.total).toBe(total);
    },
  );

  it.each([
    {
      bill: 10000,
      people: 3,
      total: 11000,
      groups: [
        { count: 2, share: 3667 },
        { count: 1, share: 3666 },
      ],
    },
    {
      bill: 9091,
      people: 4,
      total: 10000,
      groups: [{ count: 4, share: 2500 }],
    },
    {
      bill: 5,
      people: 7,
      total: 6,
      groups: [
        { count: 6, share: 1 },
        { count: 1, share: 0 },
      ],
    },
  ])(
    "split/AC-2: total $total for $people people gives groups larger share first, summing to the total",
    ({ bill, people, total, groups }) => {
      // 10% tip: 100,00 -> 110,00; 90,91 -> 100,00; 0,05 -> 0,06
      const result = split(bill, 1000, people);
      expect(result.total).toBe(total);
      expect(result.groups).toEqual(groups);
      const sum = result.groups.reduce((s, g) => s + g.count * g.share, 0);
      expect(sum).toBe(total);
    },
  );
});
