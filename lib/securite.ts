import 'server-only';
import crypto from 'node:crypto';
import { headers } from 'next/headers';
import { query } from './db';
import type { FormState } from './forms';

/** Nom du champ piège invisible ajouté par ActionForm : un humain ne le voit pas, un robot le remplit. */
export const HONEYPOT = 'site_web';

export function estRobot(fd: FormData): boolean {
  return String(fd.get(HONEYPOT) ?? '').trim() !== '';
}

/**
 * Adresse IP du visiteur, hachée : on ne conserve jamais l'adresse en clair.
 * On prend la DERNIÈRE adresse de X-Forwarded-For, celle ajoutée par le proxy de l'hébergeur :
 * les précédentes peuvent être inventées par le client pour contourner les limites.
 * Si l'hébergeur place plusieurs proxys devant l'application, indiquer leur nombre dans PROXY_SAUTS.
 */
export async function ipHachee(): Promise<string> {
  const h = await headers();
  const chaine = (h.get('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const sauts = Math.max(1, Number(process.env.PROXY_SAUTS) || 1);
  const ip = chaine[Math.max(0, chaine.length - sauts)] || h.get('x-real-ip')?.trim() || 'inconnue';
  return crypto.createHash('sha256').update(`elleg:${ip}`).digest('hex').slice(0, 32);
}

/** Ajoute 1 au compteur `cle` (fenêtre glissante de `fenetreSec` secondes) et renvoie la nouvelle valeur. */
export async function incrementer(cle: string, fenetreSec: number): Promise<number> {
  const rows = await query<{ n: number }>(
    `INSERT INTO rate_limits (cle, debut, n) VALUES ($1, now(), 1)
     ON CONFLICT (cle) DO UPDATE SET
       n = CASE WHEN rate_limits.debut < now() - make_interval(secs => $2) THEN 1 ELSE rate_limits.n + 1 END,
       debut = CASE WHEN rate_limits.debut < now() - make_interval(secs => $2) THEN now() ELSE rate_limits.debut END
     RETURNING n`,
    [cle, fenetreSec],
  );
  // Nettoyage occasionnel des compteurs expirés (1 fois sur 50).
  if (Math.random() < 0.02) await query("DELETE FROM rate_limits WHERE debut < now() - interval '1 day'");
  return rows[0].n;
}

/** Valeur actuelle du compteur, sans l'augmenter. */
export async function compteur(cle: string, fenetreSec: number): Promise<number> {
  const rows = await query<{ n: number }>(
    'SELECT n FROM rate_limits WHERE cle = $1 AND debut >= now() - make_interval(secs => $2)',
    [cle, fenetreSec],
  );
  return rows[0]?.n ?? 0;
}

export async function effacer(cle: string) {
  await query('DELETE FROM rate_limits WHERE cle = $1', [cle]);
}

// Limites des formulaires publics, par adresse IP.
export const LIMITES = {
  idee: { max: 5, fenetre: 3600 },
  reflexion: { max: 5, fenetre: 3600 },
  commentaire: { max: 20, fenetre: 3600 },
  signalement: { max: 10, fenetre: 3600 },
  annuaire: { max: 3, fenetre: 3600 },
  inscription: { max: 10, fenetre: 3600 },
} as const;

export const MESSAGE_LIMITE = 'Trop d’envois depuis votre connexion. Merci de réessayer dans une heure.';

/**
 * Garde commune des formulaires publics : champ piège et limite par IP.
 * Renvoie un état à retourner tel quel, ou null si l'envoi peut continuer.
 * Pour un robot, on simule un succès afin de ne rien lui apprendre.
 */
export async function garde(fd: FormData, type: keyof typeof LIMITES): Promise<FormState | null> {
  if (estRobot(fd)) return { status: 'success', message: 'Merci, votre envoi a bien été reçu.' };
  const { max, fenetre } = LIMITES[type];
  const n = await incrementer(`${type}:${await ipHachee()}`, fenetre);
  if (n > max) return { status: 'error', message: MESSAGE_LIMITE };
  return null;
}
