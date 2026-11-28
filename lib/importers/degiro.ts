import { readCsv, type CsvResult } from "./csv";
import { parseEuropeanDate, parseEuropeanDecimal } from "./values";

export type DegiroKind = "transactions" | "account" | "portfolio";
export type DegiroEvent = {
  sourceRecord: number; kind: DegiroKind; date: string; product: string | null;
  isin: string | null; quantity: string | null; price: string | null;
  amount: string | null; description: string | null; type: "BUY" | "SELL" | "CASH_UNKNOWN" | "POSITION";
  original: Record<string, string>;
};
export type DegiroPreview = { kind: DegiroKind; events: DegiroEvent[]; errors: { record: number; message: string }[]; warnings: string[] };

const key = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const get = (row: Record<string, string>, ...names: string[]) => {
  const found = Object.entries(row).find(([header]) => names.includes(key(header)));
  return found?.[1]?.trim() || null;
};
const has = (csv: CsvResult, ...names: string[]) => csv.headers.some(header => names.includes(key(header)));

/** Reconocimiento conservador por cabecera; no usa el nombre del archivo. */
export function detectDegiro(csv: CsvResult): DegiroKind | null {
  if (has(csv, "fecha") && has(csv, "producto") && has(csv, "isin") && has(csv, "cantidad") && has(csv, "precio")) return "transactions";
  if (has(csv, "fecha") && has(csv, "descripcion") && has(csv, "variacion", "importe")) return "account";
  if (!has(csv, "fecha") && has(csv, "producto") && has(csv, "isin") && has(csv, "cantidad") && has(csv, "valor")) return "portfolio";
  return null;
}

/** Vista previa experimental en español. No persiste ni concilia archivos. */
export function previewDegiro(input: Uint8Array, expected: DegiroKind, valuationDate?: string): DegiroPreview {
  const csv = readCsv(input);
  const detected = detectDegiro(csv);
  if (detected !== expected) throw new Error("Las cabeceras no corresponden al tipo de extracto seleccionado o no están soportadas.");
  if (expected === "portfolio" && (!valuationDate || !/^\d{4}-\d{2}-\d{2}$/.test(valuationDate) || parseEuropeanDate(`${valuationDate.slice(8,10)}-${valuationDate.slice(5,7)}-${valuationDate.slice(0,4)}`) !== valuationDate)) throw new Error("Indica una fecha de valoración válida para la cartera.");
  const events: DegiroEvent[] = [];
  const errors: DegiroPreview["errors"] = [];
  for (const row of csv.rows) {
    const date = expected === "portfolio" ? valuationDate! : parseEuropeanDate(get(row.values, "fecha") ?? "");
    const product = get(row.values, "producto");
    const isin = get(row.values, "isin");
    const quantityRaw = get(row.values, "cantidad");
    const priceRaw = get(row.values, "precio");
    const amountRaw = get(row.values, "variacion", "importe", "valor");
    const quantity = quantityRaw ? parseEuropeanDecimal(quantityRaw) : null;
    const price = priceRaw ? parseEuropeanDecimal(priceRaw) : null;
    const amount = amountRaw ? parseEuropeanDecimal(amountRaw) : null;
    const invalid = !date || (expected !== "account" && (!product || !isin || !quantity || quantity === "0")) || (expected === "transactions" && (!price || price.startsWith("-"))) || (quantityRaw !== null && quantity === null) || (priceRaw !== null && price === null) || (amountRaw !== null && amount === null);
    if (invalid) { errors.push({ record: row.recordNumber, message: "Faltan datos obligatorios o hay valores inválidos." }); continue; }
    events.push({ sourceRecord: row.recordNumber, kind: expected, date: date!, product, isin, quantity, price, amount, description: get(row.values, "descripcion"), type: expected === "transactions" ? (quantity!.startsWith("-") ? "SELL" : "BUY") : expected === "portfolio" ? "POSITION" : "CASH_UNKNOWN", original: row.values });
  }
  return { kind: expected, events, errors, warnings: ["Formato experimental: divisas, costes, identificación de instrumentos y conciliación requieren revisión.", "La importación y la persistencia no están habilitadas."] };
}
