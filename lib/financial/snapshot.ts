import Decimal from "decimal.js";

const D = Decimal.clone({ precision: 50, rounding: Decimal.ROUND_HALF_UP });
export type SnapshotPosition = { instrumentId: string | null; valueEur: string | null; isCash: boolean };
export type SnapshotTotals = { navEur: string | null; cashEur: string | null; positionsEur: string | null; quality: "complete" | "incomplete" };

/** Suma exclusivamente valores EUR declarados; no convierte ni rellena datos ausentes. */
export function summarizeSnapshot(positions: SnapshotPosition[]): SnapshotTotals {
  if (!positions.length) return { navEur: null, cashEur: null, positionsEur: null, quality: "incomplete" };
  let cash = new D(0), invested = new D(0), incomplete = false;
  for (const position of positions) {
    if (position.valueEur === null || !/^-?\d+(?:\.\d+)?$/.test(position.valueEur)) { incomplete = true; continue; }
    const value = new D(position.valueEur);
    if (position.isCash) cash = cash.plus(value); else invested = invested.plus(value);
  }
  if (incomplete) return { navEur: null, cashEur: null, positionsEur: null, quality: "incomplete" };
  return { navEur: cash.plus(invested).toFixed(), cashEur: cash.toFixed(), positionsEur: invested.toFixed(), quality: "complete" };
}
