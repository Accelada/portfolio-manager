import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { isOwner } from "./owner";

/** La configuración se evalúa al usarse, nunca se envía al navegador. */
export function getAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret || secret.length < 32) throw new Error("Neon Auth no está configurado");
  return createNeonAuth({ baseUrl, cookies: { secret }, logLevel: "silent" });
}

/** Solo admite sesiones verificadas por Neon y el propietario configurado. */
export async function getOwnerSession() {
  if (!process.env.OWNER_EMAIL) return null;
  try {
    const { data, error } = await getAuth().getSession();
    if (error || !data?.user || !isOwner(process.env.OWNER_EMAIL, { email: data.user.email, emailVerified: data.user.emailVerified })) return null;
    return data;
  } catch {
    return null;
  }
}
