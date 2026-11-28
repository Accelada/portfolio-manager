import { describe, expect, it } from "vitest";
import { CsvValidationError, readCsv } from "./csv";

const bytes = (text: string) => new TextEncoder().encode(text);
describe("lector CSV genérico", () => {
  it("interpreta delimitadores, BOM, comillas y separadores dentro de campos", () => {
    const result = readCsv(bytes('\ufeffFecha;Descripción;Importe\n01-01-2024;"Compra; ejemplo";"1.234,56"'));
    expect(result.delimiter).toBe(";");
    expect(result.rows[0].values).toEqual({ Fecha: "01-01-2024", Descripción: "Compra; ejemplo", Importe: "1.234,56" });
  });
  it("conserva filas idénticas sin deduplicarlas", () => {
    const result = readCsv(bytes("fecha,importe\n2024-01-01,10\n2024-01-01,10"));
    expect(result.rows).toHaveLength(2);
  });
  it("rechaza cabeceras duplicadas y filas con campos faltantes", () => {
    expect(() => readCsv(bytes("fecha,Fecha\na,b"))).toThrow(CsvValidationError);
    expect(() => readCsv(bytes("fecha,importe\na,b\nc"))).toThrow(CsvValidationError);
  });
  it("rechaza archivos vacíos, sobredimensionados y UTF-8 inválido", () => {
    expect(() => readCsv(new Uint8Array())).toThrow(CsvValidationError);
    expect(() => readCsv(bytes("a,b\n1,2"), 3)).toThrow(CsvValidationError);
    expect(() => readCsv(new Uint8Array([0xff]))).toThrow(CsvValidationError);
  });
});
