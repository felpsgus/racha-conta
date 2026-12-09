import { announcement, copy, formatBRL, historyCopy, shareLines } from "./copy";
import {
  add,
  deleteName,
  itemText,
  remove,
  validEntries,
  type Entry,
} from "./history";
import {
  parseBill,
  parsePeople,
  parseTipPercent,
  split,
  toFieldText,
} from "./split";
import { APP_KEY, load, save } from "./storage";

const fields = {
  bill: parseBill,
  tipPercent: parseTipPercent,
  people: parsePeople,
};
type Field = keyof typeof fields;
const names = Object.keys(fields) as Field[];

const input = (name: Field) =>
  document.getElementById(name) as HTMLInputElement;
const result = document.getElementById("result")!;

function row(label: string, amount: string, className = ""): HTMLElement {
  const div = document.createElement("div");
  div.className = className;
  const dt = document.createElement("dt");
  dt.textContent = label;
  const dd = document.createElement("dd");
  dd.textContent = amount;
  div.append(dt, dd);
  return div;
}

const announcer = document.getElementById("announcement")!;
let announceTimer: ReturnType<typeof setTimeout> | undefined;

/** AC-8: the hidden region gets `text` 500 ms after the last call. */
function announce(text: string): void {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => (announcer.textContent = text), 500);
}

/** The field's number, or its AC-7 message ("" when valid or empty). */
function parse(name: Field): { value?: number; error: string } {
  const parsed = fields[name](input(name).value);
  if (typeof parsed === "number") return { value: parsed, error: "" };
  return { error: parsed === "empty" ? "" : copy.errors[name][parsed] };
}

/** The three field values, or undefined while any is empty or invalid. */
function current(): Omit<Entry, "id" | "savedAt"> | undefined {
  const [bill, tipPercent, people] = names.map((n) => parse(n).value);
  if (bill === undefined || tipPercent === undefined || people === undefined)
    return undefined;
  return { bill, tipPercent, people };
}

/** Renders the result area and returns the AC-8 sentence for it. */
function renderAndGetAnnouncement(): string {
  const values = current();
  if (!values) {
    result.textContent = copy.hint;
    return copy.hint;
  }
  const s = split(values.bill, values.tipPercent, values.people);
  const list = document.createElement("dl");
  list.append(
    row(copy.rows.tip, formatBRL(s.tip)),
    row(copy.rows.total, formatBRL(s.total)),
    ...shareLines(s.groups).map(({ label, amount }) =>
      row(label, amount, "share"),
    ),
  );
  result.replaceChildren(list);
  return announcement(s);
}

function showError(name: Field, message: string): void {
  const field = input(name);
  const error = document.getElementById(`${name}-error`)!;
  error.textContent = message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", error.id);
  } else {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
}

for (const name of names) {
  document.querySelector(`label[for="${name}"]`)!.textContent =
    copy.labels[name];
  const field = input(name);
  field.addEventListener("input", () => {
    // AC-7: any input hides the error; the next blur shows the current one.
    showError(name, "");
    announce(renderAndGetAnnouncement());
    resetSave();
  });
  field.addEventListener("blur", () => showError(name, parse(name).error));
}

const saveButton = document.getElementById("save")!;
const status = document.getElementById("status")!;
const list = document.getElementById("history-list")!;
const empty = document.getElementById("history-empty")!;
const heading = document.getElementById("history-heading")!;
const clearButton = document.getElementById("clear")!;
saveButton.textContent = historyCopy.save;
heading.textContent = historyCopy.heading;
empty.textContent = historyCopy.empty;
clearButton.textContent = historyCopy.clear;

function showStatus(text: string, failed = false): void {
  status.textContent = text;
  status.classList.toggle("failed", failed);
}

/** history/AC-1: shown only while valid; any change re-enables it. */
function resetSave(): void {
  saveButton.hidden = !current();
  saveButton.removeAttribute("aria-disabled");
  showStatus("");
}

function renderHistory(entries: Entry[]): void {
  list.replaceChildren(
    ...entries.map((e) => {
      const open = document.createElement("button");
      open.type = "button";
      open.className = "history-item";
      const suffix = document.createElement("span");
      suffix.className = "visually-hidden";
      suffix.textContent = historyCopy.openSuffix;
      open.append(itemText(e), " ", suffix);
      open.addEventListener("click", () => reopen(e));
      const del = document.createElement("button");
      del.type = "button";
      del.className = "button secondary delete";
      del.textContent = historyCopy.delete;
      del.setAttribute("aria-label", deleteName(e));
      del.addEventListener("click", () => {
        // history/AC-8: the position in the re-read list, not the one on screen.
        let i = -1;
        const removed = write((entries) => {
          i = entries.findIndex((x) => x.id === e.id);
          return remove(entries, e.id);
        });
        if (!removed) return;
        showStatus(historyCopy.deleted);
        // history/AC-8: the Apagar below, else above, else the heading.
        const dels = list.querySelectorAll<HTMLElement>(".delete");
        (dels[i] ?? dels[i - 1] ?? heading).focus();
      });
      const li = document.createElement("li");
      li.append(open, del);
      return li;
    }),
  );
  empty.hidden = entries.length > 0;
  clearButton.hidden = entries.length === 0;
}

/** history/AC-10: the entry's values back in the fields, as if typed at once. */
function reopen(e: Entry): void {
  const text = toFieldText(e);
  for (const name of names) {
    input(name).value = text[name];
    showError(name, "");
  }
  announce(renderAndGetAnnouncement());
  resetSave();
  input("bill").focus();
}

/** The stored history, untrusted until validated (history/AC-5). */
const stored = () => validEntries(load<unknown>(APP_KEY, []));

/** history/AC-6: re-read storage, apply, write; the screen changes only if the write held. */
function write(change: (entries: Entry[]) => Entry[]): boolean {
  const next = change(stored());
  if (!save(APP_KEY, next)) {
    showStatus(historyCopy.failed, true);
    return false;
  }
  renderHistory(next);
  return true;
}

saveButton.addEventListener("click", () => {
  const values = current();
  if (saveButton.getAttribute("aria-disabled") === "true" || !values) return;
  const entry = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    ...values,
  };
  if (!write((entries) => add(entries, entry))) return;
  saveButton.setAttribute("aria-disabled", "true");
  showStatus(historyCopy.saved);
});

clearButton.addEventListener("click", () => {
  if (!window.confirm(historyCopy.confirmClear)) return;
  if (!write(() => [])) return;
  showStatus(historyCopy.cleared);
  heading.focus();
});

renderAndGetAnnouncement();
renderHistory(stored());
