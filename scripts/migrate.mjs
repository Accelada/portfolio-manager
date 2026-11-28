import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { Client } from 'pg';

// DATABASE_URL_DIRECT debe apuntar expresamente al entorno autorizado.
const url = process.env.DATABASE_URL_DIRECT;
if (!url || new URL(url).hostname.includes('-pooler')) throw new Error('Configura DATABASE_URL_DIRECT con una conexión directa al entorno autorizado.');
const client = new Client({ connectionString: url });
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('portfolio-manager-migrations'))");
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, sha256 char(64) NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
  const files = (await readdir('migrations')).filter(name => /^\d+_[a-z0-9_]+\.sql$/.test(name)).sort();
  for (const name of files) {
    const content = await readFile(`migrations/${name}`, 'utf8');
    const hash = createHash('sha256').update(content).digest('hex');
    const existing = await client.query('SELECT sha256 FROM schema_migrations WHERE name=$1', [name]);
    if (existing.rows.length && existing.rows[0].sha256 !== hash) throw new Error(`Migración modificada: ${name}`);
    if (!existing.rows.length) {
      await client.query(content);
      await client.query('INSERT INTO schema_migrations(name,sha256) VALUES($1,$2)', [name, hash]);
      console.log(`Aplicada: ${name}`);
    }
  }
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Migración cancelada; no se han confirmado cambios.');
  if (error instanceof Error && error.message.startsWith('Migración modificada:')) console.error(error.message);
  process.exitCode = 1;
} finally { await client.end(); }
