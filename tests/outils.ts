import crypto from 'node:crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import type { Browser, BrowserContext } from '@playwright/test';

export function db() {
  return new pg.Client({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });
}

export async function sql<T extends pg.QueryResultRow = pg.QueryResultRow>(texte: string, params: unknown[] = []) {
  const c = db();
  await c.connect();
  try {
    return (await c.query<T>(texte, params)).rows;
  } finally {
    await c.end();
  }
}

/** Une adresse IP fictive par test, pour que les limites d'envoi d'un test ne gênent pas les autres. */
export function ipFictive() {
  const b = crypto.randomBytes(3);
  return `10.${b[0]}.${b[1]}.${b[2]}`;
}

export async function contexte(browser: Browser, ip = ipFictive()): Promise<BrowserContext> {
  return browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': ip } });
}

export async function compte(role: string) {
  const email = `test-${role}-${crypto.randomBytes(4).toString('hex')}@elleg.test`;
  const password = crypto.randomBytes(12).toString('base64url');
  await sql('INSERT INTO users (email, nom, password_hash, role) VALUES ($1, $2, $3, $4)', [email, `Test ${role}`, await bcrypt.hash(password, 10), role]);
  return { email, password };
}
