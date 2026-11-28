import Papa from "papaparse";
import { parseEuropeanDate, parseEuropeanDecimal } from "./values";
import { classifyAccountMovement } from "./degiro-account";

export type ObservedKind = "account" | "transactions" | "portfolio";
export type ObservedRecord = { recordNumber: number; values: string[]; date: string | null; quantity: string | null; amount: string | null; classification: ReturnType<typeof classifyAccountMovement> | null };
export type ObservedPreview = { kind: ObservedKind; headers: string[]; records: ObservedRecord[]; issues: { recordNumber: number; message: string }[] };
const canonical = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const required: Record<ObservedKind, Record<number, string[]>> = {
  transactions: { 0: ["fecha"], 1: ["hora"], 2: ["producto"], 3: ["isin"], 6: ["cantidad"], 7: ["precio"] },
  account: { 0: ["fecha"], 1: ["hora"], 2: ["fecha valor"], 3: ["producto"], 4: ["isin"], 5: ["descripcion"] },
  portfolio: { 0: ["producto"], 1: ["isin"], 2: ["cantidad"], 3: ["precio"] },
};

/** Variante posicional española documentada: conserva columnas vacías y duplicadas. */
export function readObservedDegiro(input: Uint8Array, kind: ObservedKind): ObservedPreview {
  if (!input.length || input.length > 5_000_000) throw new Error("Tamaño de archivo inválido.");
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(input).replace(/^\uFEFF/, ""); }
  catch { throw new Error("El archivo no es UTF-8 válido."); }
  if (text.includes("\0")) throw new Error("El archivo contiene caracteres inválidos.");
  const result = Papa.parse<string[]>(text, { delimiter: ",", skipEmptyLines: "greedy" });
  if (result.errors.length || !result.data.length || result.data.length > 100_001) throw new Error("El CSV está mal formado o supera el límite de registros.");
  const headers = result.data[0];
  const width = { transactions: 17, account: 12, portfolio: 7 }[kind];
  if (headers.length !== width || Object.entries(required[kind]).some(([index, names]) => !names.includes(canonical(headers[Number(index)] ?? "")))) throw new Error("La cabecera no coincide con la variante española documentada.");
  const records: ObservedRecord[] = [];
  const issues: ObservedPreview["issues"] = [];
  result.data.slice(1).forEach((values, index) => {
    const recordNumber = index + 2;
    if (values.length !== width) { issues.push({ recordNumber, message: "Número de columnas incorrecto." }); return; }
    const date = kind === "portfolio" ? null : parseEuropeanDate(values[0]);
    const quantityText = kind === "account" ? "" : values[kind === "transactions" ? 6 : 2].trim();
    const amountText = values[kind === "transactions" ? 15 : kind === "account" ? 8 : 6].trim();
    const quantity = quantityText ? parseEuropeanDecimal(quantityText) : null;
    const amount = amountText ? parseEuropeanDecimal(amountText) : null;
    if ((kind !== "portfolio" && !date) || (quantityText && quantity === null) || (amountText && amount === null)) { issues.push({ recordNumber, message: "Fecha o importe inválido." }); return; }
    const classification = kind === "account" ? classifyAccountMovement(values[5], amount, values[7].trim()) : null;
    records.push({ recordNumber, values, date, quantity, amount, classification });
  });
  return { kind, headers, records, issues };
}
