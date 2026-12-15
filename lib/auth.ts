import 'server-only';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { one, query } from './db';
import type { Role } from './constants';

// En production, le préfixe __Host- oblige le navigateur à n'accepter ce cookie qu'en HTTPS,
// pour ce domaine exact (pas de sous-domaine) et sur tout le site : il ne peut pas être écrasé.
const PROD = process.env.NODE_ENV === 'production';
const COOKIE = PROD ? '__Host-elleg_session' : 'elleg_session';
const DUREE_JOURS = 7;

export type User = { id: number; email: string; nom: string; role: Role };

// Qui peut faire quoi (RBAC, section 9.1 du cahier des charges). L'administrateur peut tout faire.
export const PERMISSIONS = {
  moderer: ['moderateur'],
  qualifier: ['animateur', 'referent'],
  decider: ['animateur'],
  contenus: ['animateur'],
  formations: ['pedagogique'],
  signalements: ['moderateur', 'animateur'],
  annuaire: ['moderateur', 'referent', 'animateur'],
  verifier: ['referent', 'animateur'],
  indicateurs: ['animateur', 'pedagogique', 'moderateur', 'referent'],
  utilisateurs: [],
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof PERMISSIONS;

export function can(user: User | null, perm: Permission): boolean {
  if (!user) return false;
  return user.role === 'admin' || (PERMISSIONS[perm] as readonly Role[]).includes(user.role);
}

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function login(email: string, password: string): Promise<User | null> {
  const row = await one<User & { password_hash: string; actif: boolean }>(
    'SELECT id, email, nom, role, password_hash, actif FROM users WHERE email = lower($1)',
    [email.trim()],
  );
  // Comparaison effectuée même si le compte n'existe pas, pour ne pas révéler les e-mails valides.
  const ok = await bcrypt.compare(password, row?.password_hash ?? '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva');
  if (!row || !row.actif || !ok) return null;

  const token = crypto.randomBytes(32).toString('base64url');
  await query("INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))", [hashToken(token), row.id, DUREE_JOURS]);
  await query('DELETE FROM sessions WHERE expires_at < now()');
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    // Strict : le cookie du back-office n'est jamais envoyé depuis un autre site.
    sameSite: 'strict',
    secure: PROD,
    path: '/',
    maxAge: DUREE_JOURS * 86400,
  });
  await audit(row.id, 'connexion', `user:${row.id}`);
  return { id: row.id, email: row.email, nom: row.nom, role: row.role };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query('DELETE FROM sessions WHERE id = $1', [hashToken(token)]);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return one<User>(
    `SELECT u.id, u.email, u.nom, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > now() AND u.actif`,
    [hashToken(token)],
  );
}

export async function requireUser(perm?: Permission): Promise<User> {
  const user = await currentUser();
  if (!user) redirect('/admin/connexion');
  if (perm && !can(user, perm)) redirect('/admin?refus=1');
  return user;
}

// Journal des actions d'administration (audit log).
export async function audit(userId: number | null, action: string, cible?: string, details?: unknown) {
  await query('INSERT INTO audit_log (user_id, action, cible, details) VALUES ($1, $2, $3, $4)', [
    userId,
    action,
    cible ?? null,
    details === undefined ? null : JSON.stringify(details),
  ]);
}
