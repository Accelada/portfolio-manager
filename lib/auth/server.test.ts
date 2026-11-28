import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
vi.mock("server-only", () => ({}));
vi.mock("@neon/auth/next/server", () => ({ createNeonAuth: () => ({ getSession }) }));

import { getOwnerSession } from "./server";

describe("sesión del propietario", () => {
  beforeEach(() => {
    vi.stubEnv("OWNER_EMAIL", "owner@example.test");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.example.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "x".repeat(32));
    getSession.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());
  it("acepta solo la sesión verificada del propietario", async () => {
    const session = { user: { email: "owner@example.test", emailVerified: true } };
    getSession.mockResolvedValue({ data: session, error: null });
    expect(await getOwnerSession()).toEqual(session);
  });
  it("deniega terceros, correos no verificados y errores del proveedor", async () => {
    getSession.mockResolvedValueOnce({ data: { user: { email: "other@example.test", emailVerified: true } }, error: null });
    getSession.mockResolvedValueOnce({ data: { user: { email: "owner@example.test", emailVerified: false } }, error: null });
    getSession.mockRejectedValueOnce(new Error("provider unavailable"));
    expect(await getOwnerSession()).toBeNull();
    expect(await getOwnerSession()).toBeNull();
    expect(await getOwnerSession()).toBeNull();
  });
  it("deniega configuración ausente sin consultar al proveedor", async () => {
    vi.stubEnv("OWNER_EMAIL", "");
    expect(await getOwnerSession()).toBeNull();
    expect(getSession).not.toHaveBeenCalled();
  });
});
