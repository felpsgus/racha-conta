import {
  deleteName as deleteNameText,
  formatDate,
  historyItemText,
} from "./copy";
import {
  BILL_MAX,
  BILL_MIN,
  PEOPLE_MAX,
  PEOPLE_MIN,
  TIP_MAX,
  TIP_MIN,
  split,
} from "./split";

/** One saved racha as stored (GLOSSARY "Entrada"). */
export type Entry = {
  id: string;
  savedAt: string;
  bill: number;
  tipPercent: number;
  people: number;
};

/** Item text (AC-2); timeZone only for tests, the device zone otherwise. */
export function itemText(entry: Entry, timeZone?: string): string {
  return historyItemText(
    formatDate(entry.savedAt, timeZone),
    split(entry.bill, entry.tipPercent, entry.people),
    entry.people,
  );
}

/** Accessible name of the item's "Apagar" button (AC-8). */
export function deleteName(entry: Entry, timeZone?: string): string {
  return deleteNameText(
    formatDate(entry.savedAt, timeZone),
    split(entry.bill, entry.tipPercent, entry.people).total,
  );
}

const MAX_ENTRIES = 50;

const inRange = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** Stored data is untrusted: keep the first 50 valid entries, stored order (AC-5, AC-3). */
export function validEntries(stored: unknown): Entry[] {
  if (!Array.isArray(stored)) return [];
  const seen = new Set<string>();
  const result: Entry[] = [];
  for (const e of stored as unknown[]) {
    if (result.length === MAX_ENTRIES) break;
    if (typeof e !== "object" || e === null) continue;
    const { id, savedAt, bill, tipPercent, people } = e as Record<
      string,
      unknown
    >;
    if (
      typeof id !== "string" ||
      id === "" ||
      seen.has(id) ||
      typeof savedAt !== "string" ||
      Number.isNaN(Date.parse(savedAt)) ||
      !inRange(bill, BILL_MIN, BILL_MAX) ||
      !inRange(tipPercent, TIP_MIN, TIP_MAX) ||
      !inRange(people, PEOPLE_MIN, PEOPLE_MAX)
    )
      continue;
    seen.add(id);
    result.push({ id, savedAt, bill, tipPercent, people });
  }
  return result;
}

/** The history with the new entry on top, at most 50 (AC-3). */
export function add(entries: Entry[], entry: Entry): Entry[] {
  return [entry, ...entries].slice(0, MAX_ENTRIES);
}

/** The history without the entry with that id (AC-8). */
export function remove(entries: Entry[], id: string): Entry[] {
  return entries.filter((e) => e.id !== id);
}
