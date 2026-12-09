import { describe, expect, it } from "vitest";
import { announcement, formatBRL, shareLines, sharesText } from "./copy";

// Intl writes U+00A0 between "R$" and the amount; compare with plain spaces.
const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("copy", () => {
  it("split/AC-6: amounts use pt-BR currency format", () => {
    expect(plain(formatBRL(123456))).toBe("R$ 1.234,56");
  });

  it.each([
    {
      name: "all equal, pessoas > 1 (R$ 100,00 / 4)",
      groups: [{ count: 4, share: 2500 }],
      lines: ["Cada um paga R$ 25,00"],
    },
    {
      name: "pessoas = 1 (R$ 110,00 / 1)",
      groups: [{ count: 1, share: 11000 }],
      lines: ["1 pessoa paga R$ 110,00"],
    },
    {
      name: "uneven (R$ 110,00 / 3)",
      groups: [
        { count: 2, share: 3667 },
        { count: 1, share: 3666 },
      ],
      lines: ["2 pessoas pagam R$ 36,67", "1 pessoa paga R$ 36,66"],
    },
    {
      name: "uneven (R$ 0,06 / 7)",
      groups: [
        { count: 6, share: 1 },
        { count: 1, share: 0 },
      ],
      lines: ["6 pessoas pagam R$ 0,01", "1 pessoa paga R$ 0,00"],
    },
  ])("split/AC-6: share lines, $name", ({ groups, lines }) => {
    expect(sharesText(groups).map(plain)).toEqual(lines);
  });

  it("split/AC-6: share lines as label and amount pairs (R$ 110,00 / 3)", () => {
    const pairs = shareLines([
      { count: 2, share: 3667 },
      { count: 1, share: 3666 },
    ]).map(({ label, amount }) => ({ label, amount: plain(amount) }));
    expect(pairs).toEqual([
      { label: "2 pessoas pagam", amount: "R$ 36,67" },
      { label: "1 pessoa paga", amount: "R$ 36,66" },
    ]);
    expect(shareLines([{ count: 4, share: 2500 }])[0].label).toBe(
      "Cada um paga",
    );
  });

  it("split/AC-8: announcement sentence for R$ 100,00 at 10% for 3 people", () => {
    const text = announcement({
      tip: 1000,
      total: 11000,
      groups: [
        { count: 2, share: 3667 },
        { count: 1, share: 3666 },
      ],
    });
    expect(plain(text)).toBe(
      "Gorjeta R$ 10,00, total R$ 110,00. 2 pessoas pagam R$ 36,67, 1 pessoa paga R$ 36,66.",
    );
  });
});
