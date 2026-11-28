import { describe, expect, it } from "vitest";
import { previewDegiro } from "./degiro";
const csv = (s: string) => new TextEncoder().encode(s);
describe("vista previa DEGIRO experimental", () => {
 it("identifica compras y ventas sintéticas conservando multiplicidad", () => {
  const data = csv("Fecha;Producto;ISIN;Cantidad;Precio\n01-01-2024;Ejemplo;XX0000000000;2;10,50\n01-01-2024;Ejemplo;XX0000000000;2;10,50\n02-01-2024;Ejemplo;XX0000000000;-1;11,00");
  const result = previewDegiro(data, "transactions");
  expect(result.events.map(e => e.type)).toEqual(["BUY", "BUY", "SELL"]);
  expect(result.events[0].price).toBe("10.5");
 });
 it("rechaza archivos de otra clase y registra filas inválidas", () => {
  const data = csv("Fecha;Producto;ISIN;Cantidad;Precio\n32-01-2024;Ejemplo;XX0000000000;2;10,50");
  expect(() => previewDegiro(data, "account")).toThrow();
  expect(previewDegiro(data, "transactions").errors).toHaveLength(1);
 });
 it("no convierte snapshots en compras y requiere fecha explícita", () => {
  const data = csv("Producto;ISIN;Cantidad;Valor\nEjemplo;XX0000000000;2;100,00");
  expect(() => previewDegiro(data, "portfolio")).toThrow();
  expect(previewDegiro(data, "portfolio", "2024-01-01").events[0].type).toBe("POSITION");
 });
 it("mantiene efectivo sin clasificar en ausencia de reglas verificadas", () => {
  const data = csv("Fecha;Descripción;Variación\n01-01-2024;Movimiento;12,50");
  expect(previewDegiro(data, "account").events[0].type).toBe("CASH_UNKNOWN");
 });
});
