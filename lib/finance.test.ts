import { describe, expect, it } from "vitest";
import { realValue, xirr } from "./finance";
describe("c?lculos financieros", () => {
 it("calcula una rentabilidad anual para dos flujos", () => expect(xirr([{date:"2023-01-01",amount:-1000},{date:"2024-01-01",amount:1100}])).toBeCloseTo(.1, 2));
 it("rechaza flujos sin cambio de signo", () => expect(xirr([{date:"2024-01-01",amount:-100}])).toBeNull());
 it("usa ACT/365 con un intervalo de exactamente 365 días", () => expect(xirr([{date:"2023-01-01",amount:-1000},{date:"2024-01-01",amount:1100}])).toBeCloseTo(.1, 8));
 it("ordena los flujos y agrega los importes de una misma fecha", () => expect(xirr([{date:"2024-01-01",amount:1100},{date:"2023-01-01",amount:-400},{date:"2023-01-01",amount:-600}])).toBeCloseTo(.1, 8));
 it("rechaza fechas imposibles y valores no finitos", () => {
  expect(xirr([{date:"2023-02-30",amount:-100},{date:"2024-01-01",amount:110}])).toBeNull();
  expect(xirr([{date:"2023-01-01",amount:-100},{date:"2024-01-01",amount:Infinity}])).toBeNull();
 });
 it("rechaza posibles raíces múltiples y flujos simultáneos netos nulos", () => {
  expect(xirr([{date:"2021-01-01",amount:-100},{date:"2022-01-01",amount:230},{date:"2023-01-01",amount:-132}])).toBeNull();
  expect(xirr([{date:"2023-01-01",amount:-100},{date:"2023-01-01",amount:100}])).toBeNull();
 });
 it("expresa un valor hist?rico en euros del ?ltimo ?ndice", () => expect(realValue(100, 100, 120)).toBe(120));
});
