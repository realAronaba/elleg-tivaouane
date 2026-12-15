// Crée ou met à jour un compte du back-office.
// Usage : npm run admin:create -- email@exemple.sn "Nom Prénom" motdepasse [role]
// Rôles : admin, moderateur, animateur, pedagogique, referent
import bcrypt from 'bcryptjs';
import { client } from './db.mjs';

const [email, nom, password, role = 'admin'] = process.argv.slice(2);
if (!email || !nom || !password) {
  console.error('Usage : npm run admin:create -- email "Nom" motdepasse [role]');
  process.exit(1);
}
if (password.length < 10) {
  console.error('Le mot de passe doit contenir au moins 10 caractères.');
  process.exit(1);
}
const db = client();
await db.connect();
const hash = await bcrypt.hash(password, 12);
await db.query(
  `INSERT INTO users (email, nom, password_hash, role) VALUES (lower($1), $2, $3, $4)
   ON CONFLICT (email) DO UPDATE SET nom = EXCLUDED.nom, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, actif = true`,
  [email, nom, hash, role],
);
// Mot de passe ou rôle changé : les sessions ouvertes de ce compte sont fermées.
await db.query('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = lower($1))', [email]);
console.log(`Compte ${email} (${role}) prêt.`);
await db.end();
