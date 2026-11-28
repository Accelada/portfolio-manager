/** Política pura de autorización; la identidad debe proceder de un proveedor verificado en servidor. */
export type VerifiedIdentity = { email: string | null; emailVerified: boolean };

function normalizeEmail(value: string | null | undefined): string | null {
  const email = value?.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

/** Deniega por defecto si falta configuración, identidad o verificación del correo. */
export function isOwner(ownerEmail: string | undefined, identity: VerifiedIdentity | null): boolean {
  const owner = normalizeEmail(ownerEmail);
  const email = normalizeEmail(identity?.email);
  return owner !== null && email !== null && identity?.emailVerified === true && owner === email;
}
