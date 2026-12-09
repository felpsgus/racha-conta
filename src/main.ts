import { announcement, copy, formatBRL, historyCopy, shareLines } from "./copy";
import { add, itemText, validEntries, type Entry } from "./history";
import { parseBill, parsePeople, parseTipPercent, split } from "./split";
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
saveButton.textContent = historyCopy.save;
document.getElementById("history-heading")!.textContent = historyCopy.heading;
empty.textContent = historyCopy.empty;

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
      const li = document.createElement("li");
      li.textContent = itemText(e);
      return li;
    }),
  );
  empty.hidden = entries.length > 0;
}

/** history/AC-6: re-read storage, apply, write; the screen changes only if the write held. */
function write(change: (entries: Entry[]) => Entry[]): Entry[] | undefined {
  const next = change(validEntries(load<unknown>(APP_KEY, [])));
  if (!save(APP_KEY, next)) {
    showStatus(historyCopy.failed, true);
    return undefined;
  }
  renderHistory(next);
  return next;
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

renderAndGetAnnouncement();
renderHistory(validEntries(load<unknown>(APP_KEY, [])));
