import type { Group, Split } from "./split";

// Every interface string (specs/split/design.md, Copy table).
export const copy = {
  title: "Racha Conta",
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

/** One line per group, in group order (AC-6). */
export function sharesText(groups: Group[]): string[] {
  if (groups.length === 1 && groups[0].count > 1) {
    return [`Cada um paga ${formatBRL(groups[0].share)}`];
  }
  return groups.map(({ count, share }) =>
    count === 1
      ? `1 pessoa paga ${formatBRL(share)}`
      : `${count} pessoas pagam ${formatBRL(share)}`,
  );
}

/** The hidden live-region sentence (AC-8). */
export function announcement({ tip, total, groups }: Split): string {
  return `Gorjeta ${formatBRL(tip)}, total ${formatBRL(total)}. ${sharesText(groups).join(", ")}.`;
}
