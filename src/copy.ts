import type { Group, Split } from "./split";

// Every interface string (specs/split/design.md, Copy table).
export const copy = {
  labels: {
    bill: "Valor da conta",
    tipPercent: "Gorjeta (%)",
    people: "Pessoas",
  },
  rows: { tip: "Gorjeta", total: "Total" },
  hint: "Preencha a conta, a gorjeta e o número de pessoas.",
  errors: {
    bill: {
      format: "Use só números, com até 2 casas decimais.",
      range: "Informe um valor entre R$ 0,01 e R$ 99.999,99.",
    },
    tipPercent: {
      format: "Use só números, com até 2 casas decimais.",
      range: "Informe uma gorjeta entre 0% e 100%.",
    },
    people: {
      format: "Use só números inteiros.",
      range: "Informe de 1 a 100 pessoas.",
    },
  },
} as const;

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Cents as "R$ 1.234,56" (Intl puts U+00A0 after "R$"). */
export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/** One label and amount per group, in group order (AC-6). */
export function shareLines(
  groups: Group[],
): { label: string; amount: string }[] {
  if (groups.length === 1 && groups[0].count > 1) {
    return [{ label: "Cada um paga", amount: formatBRL(groups[0].share) }];
  }
  return groups.map(({ count, share }) => ({
    label: count === 1 ? "1 pessoa paga" : `${count} pessoas pagam`,
    amount: formatBRL(share),
  }));
}

/** One line per group, in group order (AC-6). */
export function sharesText(groups: Group[]): string[] {
  return shareLines(groups).map(({ label, amount }) => `${label} ${amount}`);
}

/** The hidden live-region sentence (AC-8). */
export function announcement({ tip, total, groups }: Split): string {
  return `Gorjeta ${formatBRL(tip)}, total ${formatBRL(total)}. ${sharesText(groups).join(", ")}.`;
}

// Every history string (specs/history/design.md, Copy table).
export const historyCopy = {
  save: "Salvar no histórico",
  saved: "Salvo no histórico.",
  deleted: "Racha apagado.",
  cleared: "Histórico apagado.",
  failed: "Não foi possível salvar neste navegador.",
  heading: "Histórico",
  empty: "Nenhum racha salvo ainda.",
  openSuffix: "Abrir no cálculo",
  delete: "Apagar",
  clear: "Limpar histórico",
  confirmClear: "Apagar todo o histórico?",
} as const;

/** "08/12/26, 21:40" in pt-BR; device time zone unless one is given (tests). */
export function formatDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

/** History item text (history/AC-2). */
export function historyItemText(
  date: string,
  { total, groups }: Split,
  people: number,
): string {
  const shares = groups
    .map(({ count, share }) => `${count} × ${formatBRL(share)}`)
    .join(", ");
  const who = people === 1 ? "1 pessoa" : `${people} pessoas`;
  return `${date} · ${formatBRL(total)} · ${who} · ${shares}`;
}

/** Accessible name of an item's delete button (history/AC-8). */
export function deleteLabel(date: string, total: number): string {
  return `Apagar racha de ${date}, ${formatBRL(total)}`;
}
