import { describe, expect, it } from "vitest";
import { summarizeFlows } from "./flows";
describe("flujos externos", () => {
 it("distingue aportaciones brutas, retiradas, neto y beneficio", () => {
  const result = summarizeFlows([{ date: "2024-01-01", amountEur: "100.10" }, { date: "2024-02-01", amountEur: "-20.05" }], "90.05", true);
  expect(result).toEqual({ grossContributions: "100.1", withdrawals: "20.05", netContributions: "80.05", profit: "10", absoluteReturn: expect.any(String) });
 });
 it("no calcula beneficio sin historial completo ni ratio con neto no positivo", () => {
  expect(summarizeFlows([], "100", false).profit).toBeNull();
  expect(summarizeFlows([], "100", true).absoluteReturn).toBeNull();
 });
 it("rechaza fechas e importes inválidos", () => {
  expect(() => summarizeFlows([{ date: "2024-02-30", amountEur: "1" }], null, true)).toThrow();
  expect(() => summarizeFlows([{ date: "2024-01-01", amountEur: "NaN" }], null, true)).toThrow();
 });
});
