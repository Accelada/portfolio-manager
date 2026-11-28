export type AccountClassification = { type: "DEPOSIT" | "WITHDRAWAL" | "INTERNAL" | "UNKNOWN"; externalFlow: boolean | null; issue: string | null };

const deposits = new Set(["flatex Deposit", "Flatex Instant Deposit", "Ingreso Sofort/Trustly", "Ingreso"]);
const withdrawals = new Set(["flatex Withdrawal", "Retirada", "Retirada SEPA inmediata"]);
const internal = new Set(["Ingreso Cambio de Divisa", "Retirada Cambio de Divisa", "Dividendo", "Retención del dividendo", "Costes de transacción y/o externos de DEGIRO", "Degiro Cash Sweep Transfer"]);

/** Clasificación deliberadamente exacta; no convierte importes ni interpreta prefijos como ingresos. */
export function classifyAccountMovement(description: string, signedAmount: string | null, currency: string | null): AccountClassification {
  const value = description.trim();
  if (deposits.has(value) || withdrawals.has(value)) {
    if (currency !== "EUR" || signedAmount === null || !/^-?\d+(?:\.\d+)?$/.test(signedAmount)) return { type: "UNKNOWN", externalFlow: null, issue: "Flujo externo sin importe EUR válido." };
    const zero = /^-?0+(?:\.0+)?$/.test(signedAmount);
    const negative = signedAmount.startsWith("-");
    if (zero || (deposits.has(value) && negative) || (withdrawals.has(value) && !negative)) return { type: "UNKNOWN", externalFlow: null, issue: "El signo del flujo no coincide con su descripción." };
    return { type: deposits.has(value) ? "DEPOSIT" : "WITHDRAWAL", externalFlow: true, issue: null };
  }
  if (internal.has(value) || value.startsWith("Transferir a su Cuenta de Efectivo") || value.startsWith("Transferir desde su Cuenta de Efectivo")) return { type: "INTERNAL", externalFlow: false, issue: null };
  return { type: "UNKNOWN", externalFlow: null, issue: "Movimiento pendiente de clasificación." };
}
