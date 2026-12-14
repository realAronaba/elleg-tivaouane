// Applique, dans l'ordre, les fichiers db/migrations/*.sql qui ne l'ont pas encore été.
import fs from 'node:fs';
import path from 'node:path';
import { client } from './db.mjs';

const dir = path.resolve('db/migrations');
const db = client();
await db.connect();
await db.query('CREATE TABLE IF NOT EXISTS schema_migrations (nom text PRIMARY KEY, applique_le timestamptz NOT NULL DEFAULT now())');
const { rows } = await db.query('SELECT nom FROM schema_migrations');
const done = new Set(rows.map((r) => r.nom));

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(file)) continue;
  const sql = fs.readFileSync(path.join(dir, file), 'utf8');
  try {
    await db.query('BEGIN');
    await db.query(sql);
    await db.query('INSERT INTO schema_migrations (nom) VALUES ($1)', [file]);
    await db.query('COMMIT');
    console.log(`✓ ${file}`);
  } catch (err) {
    await db.query('ROLLBACK');
    console.error(`✗ ${file} : ${err.message}`);
    process.exitCode = 1;
    break;
  }
}
await db.end();
