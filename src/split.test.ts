import { describe, expect, it } from "vitest";
import {
  BILL_MAX,
  BILL_MIN,
  PEOPLE_MAX,
  PEOPLE_MIN,
  TIP_MAX,
  TIP_MIN,
  parseBill,
  parsePeople,
  parseTipPercent,
  split,
  toFieldText,
} from "./split";

describe("toFieldText", () => {
  it("history/AC-10: gives the field text a person would type (spec examples)", () => {
    expect(toFieldText({ bill: 10000, tipPercent: 1000, people: 3 })).toEqual({
      bill: "100,00",
      tipPercent: "10",
      people: "3",
    });
    expect(toFieldText({ bill: 5, tipPercent: 1250, people: 3 })).toEqual({
      bill: "0,05",
      tipPercent: "12,5",
      people: "3",
    });
  });

  it.each([
    [{ bill: 1, tipPercent: 0, people: 1 }, "0,01", "0", "1"],
    [
      { bill: 9999999, tipPercent: 10000, people: 100 },
      "99999,99",
      "100",
      "100",
    ],
    [{ bill: 123456, tipPercent: 1205, people: 7 }, "1234,56", "12,05", "7"],
    [{ bill: 10000, tipPercent: 1250, people: 3 }, "100,00", "12,5", "3"],
  ])(
    "history/AC-10: %j gives %j, %j, %j and parses back to the same values",
    (entry, bill, tipPercent, people) => {
      const text = toFieldText(entry);
      expect(text).toEqual({ bill, tipPercent, people });
      expect(parseBill(text.bill)).toBe(entry.bill);
      expect(parseTipPercent(text.tipPercent)).toBe(entry.tipPercent);
      expect(parsePeople(text.people)).toBe(entry.people);
    },
  );

  it("history/AC-10: the exported ranges are the ones the parsers enforce", () => {
    expect([BILL_MIN, BILL_MAX]).toEqual([1, 9999999]);
    expect([TIP_MIN, TIP_MAX]).toEqual([0, 10000]);
    expect([PEOPLE_MIN, PEOPLE_MAX]).toEqual([1, 100]);
  });
});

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
