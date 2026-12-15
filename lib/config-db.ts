import { Client } from 'pg';

/** Signale au démarrage si le compte générique créé par « db:setup » est encore actif en production. */
export async function avertirCompteParDefaut() {
  if (process.env.NODE_ENV !== 'production') return;
  const client = new Client({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    connectionTimeoutMillis: 5000,
  });
  try {
    await client.connect();
    const { rows } = await client.query("SELECT 1 FROM users WHERE email = 'admin@elleg.local' AND actif");
    if (rows.length) {
      console.warn('[sécurité] Alerte : le compte générique admin@elleg.local est actif. Créez des comptes nominatifs puis désactivez-le.');
    }
  } catch {
    // Base indisponible au démarrage : l'erreur apparaîtra à la première requête.
  } finally {
    await client.end().catch(() => {});
  }
}
