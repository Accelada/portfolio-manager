import { describe, expect, it } from "vitest";
import { isOwner } from "./owner";

describe("autorización del propietario", () => {
  it("acepta únicamente una identidad verificada que coincide con la configuración", () => {
    expect(isOwner(" Owner@example.test ", { email: "owner@example.test", emailVerified: true })).toBe(true);
  });
  it("deniega configuración ausente o incorrecta", () => {
    expect(isOwner(undefined, { email: "owner@example.test", emailVerified: true })).toBe(false);
    expect(isOwner("invalid", { email: "invalid", emailVerified: true })).toBe(false);
  });
  it("deniega identidades ausentes, sin verificar o de terceros", () => {
    expect(isOwner("owner@example.test", null)).toBe(false);
    expect(isOwner("owner@example.test", { email: "owner@example.test", emailVerified: false })).toBe(false);
    expect(isOwner("owner@example.test", { email: "other@example.test", emailVerified: true })).toBe(false);
  });
});
