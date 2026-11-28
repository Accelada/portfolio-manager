import { describe, expect, it } from "vitest";
import { classifyAccountMovement as classify } from "./degiro-account";

describe("clasificación de movimientos DEGIRO", () => {
  it("solo reconoce descripciones exactas y comprueba signo y moneda", () => {
    expect(classify("Ingreso", "120.50", "EUR")).toMatchObject({ type: "DEPOSIT", externalFlow: true });
    expect(classify("Retirada", "-50", "EUR")).toMatchObject({ type: "WITHDRAWAL", externalFlow: true });
    expect(classify("Ingreso", "-2", "EUR").type).toBe("UNKNOWN");
    expect(classify("Ingreso", "2", "USD").type).toBe("UNKNOWN");
    expect(classify("Ingreso no identificado", "2", "EUR").type).toBe("UNKNOWN");
  });
  it("no trata cambios de divisa y barridos internos como aportaciones", () => {
    for (const value of ["Ingreso Cambio de Divisa", "Retirada Cambio de Divisa", "Degiro Cash Sweep Transfer", "Transferir a su Cuenta de Efectivo de ejemplo"]) expect(classify(value, "100", "EUR")).toMatchObject({ type: "INTERNAL", externalFlow: false });
  });
  it("mantiene lo no reconocido pendiente de revisión", () => expect(classify("Otro concepto", "10", "EUR")).toMatchObject({ type: "UNKNOWN", externalFlow: null }));
});
