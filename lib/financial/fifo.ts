import Decimal from "decimal.js";

const D = Decimal.clone({ precision: 50, rounding: Decimal.ROUND_HALF_UP });
export type FifoTrade = { id: string; date: string; quantity: string; netEur: string };
export type FifoLot = { tradeId: string; date: string; quantity: string; unitEur: string };
export type FifoResult = { lots: FifoLot[]; realizedEur: string; closures: { saleId: string; lotId: string; quantity: string; gainEur: string }[] };

/** FIFO económico para una cuenta e instrumento; las ventas cortas requieren autorización explícita. */
export function calculateFifo(trades: FifoTrade[], allowShort = false): FifoResult {
  const lots: { tradeId: string; date: string; quantity: Decimal; unitEur: Decimal }[] = [];
  const closures: FifoResult["closures"] = [];
  let realized = new D(0), previous = "";
  for (const trade of trades) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trade.date) || !Number.isFinite(Date.parse(`${trade.date}T00:00:00Z`)) || new Date(`${trade.date}T00:00:00Z`).toISOString().slice(0, 10) !== trade.date || trade.date < previous) throw new Error("Fechas inválidas o ejecuciones desordenadas.");
    previous = trade.date;
    if (!/^-?\d+(?:\.\d+)?$/.test(trade.quantity) || !/^-?\d+(?:\.\d+)?$/.test(trade.netEur)) throw new Error("Importe o cantidad inválidos.");
    const quantity = new D(trade.quantity), net = new D(trade.netEur);
    if (quantity.isZero() || net.isZero() || quantity.isPositive() === net.isPositive()) throw new Error("Signos de ejecución incoherentes.");
    const unitEur = net.negated().div(quantity);
    let remaining = quantity.abs();
    while (remaining.gt(0) && lots.length && lots[0].quantity.isPositive() !== quantity.isPositive()) {
      const lot = lots[0], matched = D.min(remaining, lot.quantity.abs());
      const gain = matched.mul(quantity.isNegative() ? unitEur.minus(lot.unitEur) : lot.unitEur.minus(unitEur));
      realized = realized.plus(gain); closures.push({ saleId: trade.id, lotId: lot.tradeId, quantity: matched.toFixed(), gainEur: gain.toFixed() });
      lot.quantity = lot.quantity.plus(quantity.isNegative() ? matched.negated() : matched);
      remaining = remaining.minus(matched);
      if (lot.quantity.isZero()) lots.shift();
    }
    if (remaining.gt(0)) {
      if (quantity.isNegative() && !allowShort) throw new Error("Venta sin lotes suficientes; historial incompleto o corto no autorizado.");
      lots.push({ tradeId: trade.id, date: trade.date, quantity: quantity.isNegative() ? remaining.negated() : remaining, unitEur });
    }
  }
  return { lots: lots.map(lot => ({ ...lot, quantity: lot.quantity.toFixed(), unitEur: lot.unitEur.toFixed() })), realizedEur: realized.toFixed(), closures };
}
