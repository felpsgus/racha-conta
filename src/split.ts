export type ParseError = "empty" | "format" | "range";

/** Valid ranges: conta in cents, gorjeta in hundredths of a percent, pessoas whole. */
export const BILL_MIN = 1;
export const BILL_MAX = 9999999;
export const TIP_MIN = 0;
export const TIP_MAX = 10000;
export const PEOPLE_MIN = 1;
export const PEOPLE_MAX = 100;

/** Digits with an optional 1-2 digit decimal part, as an integer in hundredths. */
function parseHundredths(
  text: string,
  min: number,
  max: number,
): number | ParseError {
  const trimmed = text.trim();
  if (trimmed === "") return "empty";
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(trimmed);
  if (!match) return "format";
  const value =
    parseInt(match[1], 10) * 100 +
    parseInt((match[2] ?? "").padEnd(2, "0"), 10);
  return value < min || value > max ? "range" : value;
}

/** Conta: cents, R$ 0,01 to R$ 99.999,99. */
export function parseBill(text: string): number | ParseError {
  return parseHundredths(text, BILL_MIN, BILL_MAX);
}

/** Gorjeta: hundredths of a percent, 0% to 100%. */
export function parseTipPercent(text: string): number | ParseError {
  return parseHundredths(text, TIP_MIN, TIP_MAX);
}

/** Pessoas: whole number, 1 to 100. */
export function parsePeople(text: string): number | ParseError {
  const trimmed = text.trim();
  if (trimmed === "") return "empty";
  if (!/^\d+$/.test(trimmed)) return "format";
  const value = parseInt(trimmed, 10);
  return value < PEOPLE_MIN || value > PEOPLE_MAX ? "range" : value;
}

/** Field text as a person would type it; each parser reads it back to the same value. */
export function toFieldText(values: {
  bill: number;
  tipPercent: number;
  people: number;
}): { bill: string; tipPercent: string; people: string } {
  const hundredths = (n: number) =>
    `${Math.floor(n / 100)},${String(n % 100).padStart(2, "0")}`;
  return {
    bill: hundredths(values.bill),
    tipPercent: hundredths(values.tipPercent).replace(/,?0+$/, ""),
    people: String(values.people),
  };
}

export type Group = { count: number; share: number };
export type Split = { tip: number; total: number; groups: Group[] };

/** bill and result in cents; tipPercent in hundredths of a percent (12,5% = 1250). */
export function split(bill: number, tipPercent: number, people: number): Split {
  const tip = Math.floor((bill * tipPercent + 5000) / 10000);
  const total = bill + tip;
  const share = Math.floor(total / people);
  const extra = total % people;
  const groups = [
    { count: extra, share: share + 1 },
    { count: people - extra, share },
  ].filter((g) => g.count > 0);
  return { tip, total, groups };
}
