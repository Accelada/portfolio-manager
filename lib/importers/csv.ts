import Papa from "papaparse";

export type CsvRow = { recordNumber: number; values: Record<string, string> };
export type CsvResult = { headers: string[]; rows: CsvRow[]; delimiter: string };
export class CsvValidationError extends Error {}

/** Lector genérico limitado; no identifica plataformas ni normaliza hechos financieros. */
export function readCsv(input: Uint8Array, maxBytes = 5_000_000): CsvResult {
  if (!input.length || input.length > maxBytes) throw new CsvValidationError("El archivo está vacío o supera el tamaño permitido.");
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(input).replace(/^\uFEFF/, ""); }
  catch { throw new CsvValidationError("El archivo debe estar codificado en UTF-8."); }
  if (text.includes("\0")) throw new CsvValidationError("El archivo contiene caracteres no válidos.");
  const parsed = Papa.parse<string[]>(text, { skipEmptyLines: "greedy", delimitersToGuess: [",", ";", "\t"] });
  if (parsed.errors.length || parsed.data.length < 1) throw new CsvValidationError("El archivo CSV no tiene una estructura válida.");
  const headers = parsed.data[0].map(header => header.trim());
  if (headers.length < 2 || headers.some(header => !header) || new Set(headers.map(header => header.toLocaleLowerCase("es-ES"))).size !== headers.length) throw new CsvValidationError("Las cabeceras están vacías o duplicadas.");
  if (parsed.data.length > 100_001 || headers.length > 200) throw new CsvValidationError("El archivo supera el límite de filas o columnas.");
  const rows = parsed.data.slice(1).map((row, index) => {
    if (row.length !== headers.length) throw new CsvValidationError(`El registro ${index + 2} tiene un número de campos incorrecto.`);
    return { recordNumber: index + 2, values: Object.fromEntries(headers.map((header, column) => [header, row[column]])) };
  });
  return { headers, rows, delimiter: parsed.meta.delimiter };
}
