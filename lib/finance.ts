export type Flow = { date: string; amount: number };

/** XIRR ACT/365; rechaza flujos ambiguos, fechas inválidas y soluciones sin acotar. */
export function xirr(flows: Flow[]): number | null {
  const grouped = new Map<number, number>();
  for (const flow of flows) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(flow.date) || !Number.isFinite(flow.amount)) return null;
    const time = Date.parse(`${flow.date}T00:00:00Z`);
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== flow.date) return null;
    grouped.set(time, (grouped.get(time) ?? 0) + flow.amount);
  }
  const entries = [...grouped.entries()].filter(([, amount]) => amount !== 0).sort(([a], [b]) => a - b);
  if (entries.length < 2 || entries.some(([, amount]) => !Number.isFinite(amount))) return null;
  // Con más de un cambio de signo puede haber múltiples raíces: no elegir una arbitrariamente.
  let changes = 0;
  for (let i = 1; i < entries.length; i++) if (Math.sign(entries[i][1]) !== Math.sign(entries[i - 1][1])) changes++;
  if (changes !== 1 || entries[0][1] >= 0) return null;
  const initial = entries[0][0];
  const npv = (rate: number) => entries.reduce((total, [date, amount]) => total + amount / Math.pow(1 + rate, (date - initial) / 31536000000), 0);
  let low = -0.999999, high = 1;
  let lowValue = npv(low), highValue = npv(high);
  while (Number.isFinite(highValue) && highValue > 0 && high < 1_000_000) { high = Math.min(high * 2 + 1, 1_000_000); highValue = npv(high); }
  if (!Number.isFinite(lowValue) || !Number.isFinite(highValue) || lowValue < 0 || highValue > 0) return null;
  const scale = entries.reduce((sum, [, amount]) => sum + Math.abs(amount), 0);
  for (let i = 0; i < 300; i++) {
    const mid = (low + high) / 2;
    const value = npv(mid);
    if (!Number.isFinite(value)) return null;
    if (Math.abs(value) <= 1e-10 * scale) return mid;
    if (value > 0) { low = mid; lowValue = value; } else { high = mid; highValue = value; }
  }
  return null;
}

export function realValue(value: number, inflationIndex: number, latestIndex: number) { return value * latestIndex / inflationIndex; }
