/** Normaliza un importe europeo sin convertirlo a coma flotante. */
export function parseEuropeanDecimal(input: string): string | null {
  const trimmed = input.trim().replace(/[\u00a0\u202f]/g, " ");
  if (!trimmed) return null;
  const match = /^([+-]?)(?:(\d{1,3}(?:[. ]\d{3})+)|(\d+))(?:,(\d+))?$/.exec(trimmed);
  if (!match) return null;
  const integer = (match[2] ?? match[3]).replace(/[. ]/g, "").replace(/^0+(?=\d)/, "");
  const fraction = match[4]?.replace(/0+$/, "");
  const isZero = /^0+$/.test(integer) && !fraction;
  return `${match[1] === "-" && !isZero ? "-" : ""}${integer}${fraction ? `.${fraction}` : ""}`;
}

/** Convierte fecha europea a ISO, validando días y años bisiestos sin hora. */
export function parseEuropeanDate(input: string): string | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(input.trim());
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const timestamp = Date.parse(`${iso}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== iso) return null;
  return iso;
}
