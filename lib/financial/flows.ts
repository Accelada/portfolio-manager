import Decimal from "decimal.js";

export type ExternalFlow = { date: string; amountEur: string };
export type FlowSummary = { grossContributions: string; withdrawals: string; netContributions: string; profit: string | null; absoluteReturn: string | null };
const Money = Decimal.clone({ precision: 50, rounding: Decimal.ROUND_HALF_UP });

/** No infiere cobertura completa: el llamador debe acreditarla explícitamente. */
export function summarizeFlows(flows: ExternalFlow[], navEur: string | null, completeFromZero: boolean): FlowSummary {
  let gross = new Money(0), withdrawals = new Money(0);
  for (const flow of flows) {
    if (!/^-?\d+(?:\.\d+)?$/.test(flow.amountEur)) throw new Error("Importe de flujo inválido");
    const date = Date.parse(`${flow.date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(flow.date) || !Number.isFinite(date) || new Date(date).toISOString().slice(0, 10) !== flow.date) throw new Error("Fecha de flujo inválida");
    const amount = new Money(flow.amountEur);
    if (amount.greaterThan(0)) gross = gross.plus(amount);
    else withdrawals = withdrawals.minus(amount);
  }
  const net = gross.minus(withdrawals);
  if (navEur !== null && !/^-?\d+(?:\.\d+)?$/.test(navEur)) throw new Error("Patrimonio inválido");
  const profit = completeFromZero && navEur !== null ? new Money(navEur).minus(net) : null;
  return { grossContributions: gross.toFixed(), withdrawals: withdrawals.toFixed(), netContributions: net.toFixed(), profit: profit?.toFixed() ?? null, absoluteReturn: profit && net.greaterThan(0) ? profit.div(net).toFixed() : null };
}
