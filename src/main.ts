import { announcement, copy, formatBRL, sharesText } from "./copy";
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

/** Returns the AC-8 sentence for the current state. */
function render(): string {
  const [bill, tipPercent, people] = names.map((n) =>
    fields[n](input(n).value),
  );
  if (
    typeof bill !== "number" ||
    typeof tipPercent !== "number" ||
    typeof people !== "number"
  ) {
    result.textContent = copy.hint;
    return copy.hint;
  }
  const s = split(bill, tipPercent, people);
  const list = document.createElement("dl");
  list.append(
    row(copy.rows.tip, formatBRL(s.tip)),
    row(copy.rows.total, formatBRL(s.total)),
    ...sharesText(s.groups).map((line, i) => {
      // sharesText lines end with the amount; split it off for the share style.
      const amount = formatBRL(s.groups[i].share);
      return row(line.slice(0, -amount.length).trim(), amount, "share");
    }),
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
    // AC-7: never show an error while typing; clear it once valid or empty.
    const parsed = fields[name](field.value);
    if (typeof parsed === "number" || parsed === "empty") showError(name, "");
    announce(render());
  });
  field.addEventListener("blur", () => {
    const parsed = fields[name](field.value);
    showError(
      name,
      parsed === "format" || parsed === "range"
        ? copy.errors[name][parsed]
        : "",
    );
  });
}
render();
