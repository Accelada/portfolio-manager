import { describe, expect, it } from "vitest";
import { calculateFifo } from "./fifo";
describe("FIFO económico", () => {
 it("consume lotes antiguos parcialmente incluyendo netos", () => {
  const result = calculateFifo([{ id:"a",date:"2024-01-01",quantity:"2",netEur:"-21" },{ id:"b",date:"2024-02-01",quantity:"1",netEur:"-12" },{ id:"c",date:"2024-03-01",quantity:"-2.5",netEur:"35" }]);
  expect(result.realizedEur).toBe("8"); expect(result.lots[0].quantity).toBe("0.5"); expect(result.closures).toHaveLength(2);
 });
 it("no inventa posiciones cortas y calcula coberturas explícitas", () => {
  const trades = [{id:"s",date:"2024-01-01",quantity:"-2",netEur:"20"},{id:"b",date:"2024-02-01",quantity:"1",netEur:"-8"}];
  expect(() => calculateFifo(trades)).toThrow();
  const result = calculateFifo(trades,true); expect(result.realizedEur).toBe("2"); expect(result.lots[0].quantity).toBe("-1");
 });
});
