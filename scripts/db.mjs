// Connexion partagée par les scripts (lit .env à la racine du projet).
import 'dotenv/config';
import pg from 'pg';

export function client() {
  return new pg.Client({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });
}
