import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'elleg_vid';

// Identifiant anonyme (aucune donnée personnelle) pour éviter les soutiens en double et retrouver une progression.
export async function getVisitorId(): Promise<string | null> {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

// À appeler uniquement depuis une action serveur.
export async function ensureVisitorId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing) return existing;
  const id = crypto.randomUUID();
  jar.set(COOKIE, id, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 365, path: '/', secure: process.env.NODE_ENV === 'production' });
  return id;
}
