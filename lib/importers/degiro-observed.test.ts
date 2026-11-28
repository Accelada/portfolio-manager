import { describe, expect, it } from "vitest";
import { readObservedDegiro } from "./degiro-observed";
const bytes = (text: string) => new TextEncoder().encode(text);
describe("DEGIRO español posicional", () => {
 it("conserva cabeceras vacías, repetidas y fills idénticos", () => {
  const header = "Fecha,Hora,Producto,ISIN,Bolsa,Centro,Cantidad,Precio,,Local,,EUR,FX,AutoFX,Costes,Total EUR,ID Orden";
  const row = '01-01-2024,09:00,Ejemplo,XX0000000000,X,X,2,"10,50",EUR,"-21,00",EUR,"-21,00",1,0,0,"-21,00",orden';
  const result = readObservedDegiro(bytes(`${header}\n${row}\n${row}`), "transactions");
  expect(result.headers[8]).toBe(""); expect(result.records).toHaveLength(2); expect(result.records[0].amount).toBe("-21");
 });
 it("clasifica ingresos y deja FX como interno", () => {
  const header = "Fecha,Hora,Fecha valor,Producto,ISIN,Descripción,Tipo cambio,Divisa,Variación,Divisa,Saldo,ID Orden";
  const result = readObservedDegiro(bytes(`${header}\n01-01-2024,09:00,01-01-2024,,,Ingreso,,EUR,"100,00",EUR,"100,00",\n02-01-2024,09:00,02-01-2024,,,Ingreso Cambio de Divisa,,EUR,"10,00",EUR,"110,00",`), "account");
  expect(result.records.map(r => r.classification?.type)).toEqual(["DEPOSIT", "INTERNAL"]);
 });
 it("rechaza cabeceras incorrectas y registros con ancho inválido", () => {
  expect(() => readObservedDegiro(bytes("a,b\n1,2"), "account")).toThrow();
  const input = "Producto,ISIN,Cantidad,Precio,Divisa,Valor local,Valor EUR\nEjemplo,XX0000000000,2";
  expect(readObservedDegiro(bytes(input), "portfolio").issues).toHaveLength(1);
 });
});
