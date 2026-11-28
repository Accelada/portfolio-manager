import { describe, expect, it } from "vitest";
import { realValue, xirr } from "./finance";
describe("c?lculos financieros", () => {
 it("calcula una rentabilidad anual para dos flujos", () => expect(xirr([{date:"2023-01-01",amount:-1000},{date:"2024-01-01",amount:1100}])).toBeCloseTo(.1, 2));
 it("rechaza flujos sin cambio de signo", () => expect(xirr([{date:"2024-01-01",amount:-100}])).toBeNull());
 it("expresa un valor hist?rico en euros del ?ltimo ?ndice", () => expect(realValue(100, 100, 120)).toBe(120));
});
