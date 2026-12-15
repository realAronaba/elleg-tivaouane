// Contrôle de la configuration au démarrage du serveur (appelé par instrumentation.ts).
// Objectif : refuser de démarrer en production avec un paramétrage dangereux, plutôt que de le découvrir après une attaque.

const LOCAL = new Set(['localhost', '127.0.0.1', '::1', '']);
const FAIBLES = new Set(['postgres', 'password', 'motdepasse', 'admin', 'changeme', 'changez-moi', '123456', 'root']);

export type Constat = { niveau: 'erreur' | 'alerte'; message: string };

export function verifierConfiguration(env: NodeJS.ProcessEnv = process.env): Constat[] {
  const constats: Constat[] = [];
  const erreur = (message: string) => constats.push({ niveau: 'erreur', message });
  const alerte = (message: string) => constats.push({ niveau: 'alerte', message });

  if (env.NODE_ENV !== 'production') return constats;

  for (const v of ['PGHOST', 'PGDATABASE', 'PGUSER', 'PGPASSWORD']) {
    if (!env[v]) erreur(`La variable ${v} n'est pas définie.`);
  }
  const local = LOCAL.has((env.PGHOST ?? '').toLowerCase());
  const mdp = env.PGPASSWORD ?? '';
  if (mdp && (mdp.length < 16 || FAIBLES.has(mdp.toLowerCase()))) {
    (local ? alerte : erreur)('Le mot de passe PostgreSQL (PGPASSWORD) est trop faible : utilisez au moins 16 caractères aléatoires.');
  }
  if (!local && !['require', 'verify-ca', 'verify-full'].includes(env.PGSSLMODE ?? '')) {
    erreur('Base de données distante sans chiffrement : définissez PGSSLMODE=require (ou verify-full).');
  }
  if (env.PGUSER === 'postgres') {
    alerte("L'application se connecte avec le super-utilisateur « postgres » : créez un rôle limité (voir db/roles.sql).");
  }
  return constats;
}

export function appliquerVerification() {
  const constats = verifierConfiguration();
  for (const c of constats) console[c.niveau === 'erreur' ? 'error' : 'warn'](`[sécurité] ${c.niveau === 'erreur' ? 'ERREUR' : 'Alerte'} : ${c.message}`);
  if (constats.some((c) => c.niveau === 'erreur')) {
    throw new Error('Configuration de production dangereuse : démarrage refusé. Corrigez les erreurs [sécurité] ci-dessus.');
  }
}
