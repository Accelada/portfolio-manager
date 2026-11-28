import { describe, expect, it } from "vitest";
import { parseEuropeanDate, parseEuropeanDecimal } from "./values";

describe("valores europeos de importación", () => {
  it("normaliza cantidades exactas y conserva precisión", () => {
    expect(parseEuropeanDecimal("-1.234.567,8900")).toBe("-1234567.89");
    expect(parseEuropeanDecimal("999999999999999999999,00001")).toBe("999999999999999999999.00001");
    expect(parseEuropeanDecimal("-0,00")).toBe("0");
  });
  it("rechaza formatos ambiguos o incorrectos", () => {
    for (const value of ["", "1,2,3", "12.34", "1e3", "1.234,5 €"]) expect(parseEuropeanDecimal(value)).toBeNull();
  });
  it("valida fechas de calendario sin inventar zona horaria", () => {
    expect(parseEuropeanDate("29-02-2024")).toBe("2024-02-29");
    expect(parseEuropeanDate("29-02-2023")).toBeNull();
    expect(parseEuropeanDate("2024-02-29")).toBeNull();
  });
});
