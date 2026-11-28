export type Flow = { date: string; amount: number };
/** XIRR anualizado mediante bisecci?n. Flujos negativos son aportaciones. */
export function xirr(flows: Flow[]): number | null {
 if (flows.length < 2 || !flows.some(f => f.amount < 0) || !flows.some(f => f.amount > 0)) return null;
 const start = Date.parse(flows[0].date); if (!Number.isFinite(start) || flows.some(f => !Number.isFinite(Date.parse(f.date)))) return null;
 const npv = (r: number) => flows.reduce((sum, f) => sum + f.amount / Math.pow(1 + r, (Date.parse(f.date) - start) / 31557600000), 0);
 let lo = -0.9999, hi = 10; let a = npv(lo), b = npv(hi); if (!Number.isFinite(a) || !Number.isFinite(b) || a * b > 0) return null;
 for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2, c = npv(mid); if (Math.abs(c) < 1e-8) return mid; if (a * c <= 0) { hi = mid; b = c; } else { lo = mid; a = c; } } return (lo + hi) / 2;
}
export function realValue(value: number, inflationIndex: number, latestIndex: number) { return value * latestIndex / inflationIndex; }
