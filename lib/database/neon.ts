import "server-only";
import { neon } from "@neondatabase/serverless";

/** Crear solo en servidor; no utilizar desde componentes cliente ni exponer la URL. */
export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL no está configurada");
  return neon(connectionString);
}
