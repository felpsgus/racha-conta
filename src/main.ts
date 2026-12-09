import { announcement, copy, formatBRL, shareLines } from "./copy";
import { parseBill, parsePeople, parseTipPercent, split } from "./split";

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

/** Renders the result area and returns the AC-8 sentence for it. */
function renderAndGetAnnouncement(): string {
  const [bill, tipPercent, people] = names.map((n) => parse(n).value);
  if (bill === undefined || tipPercent === undefined || people === undefined) {
    result.textContent = copy.hint;
    return copy.hint;
  }
  const s = split(bill, tipPercent, people);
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
  });
  field.addEventListener("blur", () => showError(name, parse(name).error));
}
renderAndGetAnnouncement();
