'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { audit, login, logout, requireUser } from '@/lib/auth';
import { one, pool, query } from '@/lib/db';
import { fail, type FormState } from '@/lib/forms';
import { lirePhotos } from '@/lib/photos';
import { cheminAdmin } from '@/lib/chemins';
import { compteur, effacer, incrementer, ipHachee } from '@/lib/securite';
import { ANNUAIRE_CATEGORIES, CRITERES, DOMAINES, IDEA_STATUTS, OPP_PUBLICS, OPP_TYPES, ROLES, SUJETS } from '@/lib/constants';

// ---------- Connexion ----------
// Anti-force brute stocké en base (survit aux redémarrages, partagé entre instances) :
// 5 échecs par e-mail et 20 par adresse IP sur 15 minutes.
const FENETRE_CONNEXION = 15 * 60;
const MAX_PAR_EMAIL = 5;
const MAX_PAR_IP = 20;

export async function seConnecter(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase().slice(0, 254);
  const password = String(fd.get('password') ?? '').slice(0, 200);
  const ip = await ipHachee();
  const cleEmail = `connexion:email:${email}`;
  const cleIp = `connexion:ip:${ip}`;
  if ((await compteur(cleEmail, FENETRE_CONNEXION)) >= MAX_PAR_EMAIL || (await compteur(cleIp, FENETRE_CONNEXION)) >= MAX_PAR_IP) {
    return { status: 'error', message: 'Trop de tentatives. Réessayez dans 15 minutes.' };
  }
  const user = email && password ? await login(email, password) : null;
  if (!user) {
    await incrementer(cleEmail, FENETRE_CONNEXION);
    await incrementer(cleIp, FENETRE_CONNEXION);
    await audit(null, 'connexion_echouee', `email:${email}`, { ip });
    return { status: 'error', message: 'E-mail ou mot de passe incorrect.' };
  }
  await effacer(cleEmail);
  redirect('/admin');
}

export async function seDeconnecter() {
  await logout();
  redirect('/admin/connexion');
}

function back(path: string, message: string): never {
  revalidatePath('/', 'layout');
  redirect(`${path}${path.includes('?') ? '&' : '?'}ok=${encodeURIComponent(message)}`);
}

// Longueur maximale d'un champ texte du back-office (les plus longs : contenus de leçons, fiches services).
const TEXTE_MAX = 20000;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim().slice(0, TEXTE_MAX);
const optStr = (fd: FormData, k: string) => str(fd, k) || null;
/** Entier positif valide pour PostgreSQL (identifiants, durées), sinon 0. */
const num = (fd: FormData, k: string) => {
  const n = Number(fd.get(k));
  return Number.isInteger(n) && n > 0 && n <= 2_147_483_647 ? n : 0;
};
/** Date AAAA-MM-JJ valide, sinon null. */
const optDate = (fd: FormData, k: string) => {
  const v = str(fd, k);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null;
};
/** Lien externe : seules les adresses https:// sont acceptées. */
const lienSur = (v: string | null) => {
  if (!v) return true;
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};

// ---------- Modération (idées, réflexions, commentaires) ----------
const TABLES = { idea: 'ideas', reflection: 'reflections', comment: 'comments' } as const;

export async function moderer(fd: FormData) {
  const user = await requireUser('moderer');
  const type = str(fd, 'type') as keyof typeof TABLES;
  const id = num(fd, 'id');
  const decision = str(fd, 'decision');
  const motif = optStr(fd, 'motif');
  if (!(type in TABLES) || !id || !['publiee', 'masquee'].includes(decision)) return;
  if (decision === 'masquee' && !motif) back('/admin/moderation', 'Indiquez un motif pour masquer un contenu.');
  await query(`UPDATE ${TABLES[type]} SET moderation = $1, moderation_motif = $2 WHERE id = $3`, [decision, motif, id]);
  if (type === 'idea' && decision === 'publiee') {
    await query(`UPDATE ideas SET statut = CASE WHEN statut = 'deposee' THEN 'en_discussion' ELSE statut END, updated_at = now() WHERE id = $1`, [id]);
  }
  await audit(user.id, decision === 'publiee' ? 'publication' : 'masquage', `${type}:${id}`, { motif });
  back(cheminAdmin(str(fd, 'retour'), '/admin/moderation'), decision === 'publiee' ? 'Contenu publié.' : 'Contenu masqué.');
}

// ---------- Qualification et décision sur une idée ----------
export async function qualifierIdee(fd: FormData) {
  const user = await requireUser('qualifier');
  const id = num(fd, 'idea_id');
  const criteres = Object.fromEntries(CRITERES.map((c) => [c.key, Math.min(3, Math.max(0, Math.round(Number(fd.get(c.key))) || 0))]));
  const avis = optStr(fd, 'avis');
  const decision = str(fd, 'decision');
  await query('INSERT INTO idea_qualifications (idea_id, user_id, criteres, avis, decision) VALUES ($1,$2,$3,$4,$5)', [
    id,
    user.id,
    JSON.stringify(criteres),
    avis,
    decision || 'avis',
  ]);
  await audit(user.id, 'qualification', `idea:${id}`, { criteres, decision });
  back(`/admin/idees/${id}`, 'Grille de qualification enregistrée.');
}

const DecisionSchema = z
  .object({
    idea_id: z.coerce.number().int().positive().max(2_147_483_647),
    statut: z.enum(Object.keys(IDEA_STATUTS) as [string, ...string[]]),
    reponse_titre: z.string().trim().max(120).optional(),
    reponse_texte: z.string().trim().max(2000).optional(),
  })
  .refine((d) => !['non_retenue', 'a_reformuler', 'retenue'].includes(d.statut) || (d.reponse_texte && d.reponse_texte.length >= 10), {
    message: 'Une décision (retenue, non retenue ou à reformuler) doit être accompagnée d’une réponse motivée.',
  });

export async function deciderIdee(fd: FormData) {
  const user = await requireUser('decider');
  const parsed = DecisionSchema.safeParse(Object.fromEntries(fd));
  const id = num(fd, 'idea_id');
  if (!parsed.success) back(`/admin/idees/${id}`, parsed.error.issues[0].message);
  const d = parsed.data;
  const final = ['retenue', 'non_retenue', 'a_reformuler'].includes(d.statut);
  await query(
    `UPDATE ideas SET statut = $1, reponse_titre = $2, reponse_texte = $3, updated_at = now(),
       decided_at = CASE WHEN $4 THEN coalesce(decided_at, now()) ELSE NULL END
     WHERE id = $5`,
    [d.statut, d.reponse_titre || null, d.reponse_texte || null, final, d.idea_id],
  );
  await audit(user.id, 'decision', `idea:${d.idea_id}`, { statut: d.statut });
  back(`/admin/idees/${d.idea_id}`, 'Statut et réponse publiés.');
}

// ---------- Cap sur Demain : statut et synthèse ----------
export async function majReflexion(fd: FormData) {
  const user = await requireUser('decider');
  const id = num(fd, 'id');
  const statut = str(fd, 'statut');
  if (!['en_debat', 'synthese_prete', 'restituee'].includes(statut)) return;
  const synthese = optStr(fd, 'synthese');
  if (statut !== 'en_debat' && !synthese) back('/admin/reflexions', 'Rédigez la synthèse avant de clore le débat.');
  await query('UPDATE reflections SET statut = $1, synthese = $2 WHERE id = $3', [statut, synthese, id]);
  await audit(user.id, 'synthese', `reflection:${id}`, { statut });
  back('/admin/reflexions', 'Réflexion mise à jour.');
}

// ---------- Fiches services ----------
const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);

export async function enregistrerService(fd: FormData) {
  const user = await requireUser('contenus');
  const id = num(fd, 'id') || null;
  const domaine = str(fd, 'domaine');
  const titre = str(fd, 'titre');
  if (!titre || !(domaine in DOMAINES) || !str(fd, 'source') || !str(fd, 'guichet')) {
    back(id ? `/admin/services/${id}` : '/admin/services/nouveau', 'Titre, domaine, guichet et source sont obligatoires.');
  }
  const values = [
    titre,
    domaine,
    str(fd, 'resume'),
    str(fd, 'guichet'),
    JSON.stringify(lines(str(fd, 'pieces'))),
    JSON.stringify(lines(str(fd, 'etapes'))),
    optStr(fd, 'horaires'),
    optStr(fd, 'contact'),
    str(fd, 'source'),
    str(fd, 'referent') || 'Équipe ËLLËG Services',
    optDate(fd, 'verifie_le') || new Date().toISOString().slice(0, 10),
    fd.get('publiee') === 'on',
  ];
  let ref: number;
  if (id) {
    await query(
      `UPDATE services SET titre=$1, domaine=$2, resume=$3, guichet=$4, pieces=$5, etapes=$6, horaires=$7, contact=$8, source=$9, referent=$10,
         verifie_le=$11, publiee=$12, updated_at=now() WHERE id=$13`,
      [...values, id],
    );
    ref = id;
  } else {
    const row = await one<{ id: number }>(
      `INSERT INTO services (reference, titre, domaine, resume, guichet, pieces, etapes, horaires, contact, source, referent, verifie_le, publiee)
       VALUES ('SER-' || lpad(((SELECT coalesce(max(id), 0) FROM services) + 1)::text, 3, '0'), $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      values,
    );
    ref = row!.id;
  }
  await audit(user.id, id ? 'modification' : 'creation', `service:${ref}`);
  back('/admin/services', 'Fiche service enregistrée.');
}

// ---------- Opportunités ----------
export async function enregistrerOpportunite(fd: FormData) {
  const user = await requireUser('contenus');
  const id = num(fd, 'id') || null;
  const type = str(fd, 'type');
  const titre = str(fd, 'titre');
  const pub = str(fd, 'public');
  if (!titre || !(type in OPP_TYPES) || !(pub in OPP_PUBLICS) || !str(fd, 'organisation') || !str(fd, 'contact')) {
    back(id ? `/admin/opportunites/${id}` : '/admin/opportunites/nouveau', 'Type, titre, public, organisation et contact sont obligatoires.');
  }
  if (!lienSur(optStr(fd, 'lien'))) {
    back(id ? `/admin/opportunites/${id}` : '/admin/opportunites/nouveau', 'Le lien doit être une adresse complète commençant par https://');
  }
  if (type === 'evenement' ? !optDate(fd, 'date_evenement') : !optDate(fd, 'date_limite')) {
    back(id ? `/admin/opportunites/${id}` : '/admin/opportunites/nouveau', type === 'evenement' ? 'Indiquez la date de l’événement.' : 'Indiquez la date limite.');
  }
  const values = [
    type,
    titre,
    pub,
    num(fd, 'quartier_id') || null,
    optStr(fd, 'lieu'),
    str(fd, 'description'),
    str(fd, 'organisation'),
    optStr(fd, 'conditions'),
    str(fd, 'contact'),
    optStr(fd, 'lien'),
    optDate(fd, 'date_limite'),
    optDate(fd, 'date_evenement'),
    optDate(fd, 'verifie_le') || new Date().toISOString().slice(0, 10),
    fd.get('publiee') === 'on',
  ];
  if (id) {
    await query(
      `UPDATE opportunities SET type=$1, titre=$2, public=$3, quartier_id=$4, lieu=$5, description=$6, organisation=$7, conditions=$8, contact=$9,
         lien=$10, date_limite=$11, date_evenement=$12, verifie_le=$13, publiee=$14 WHERE id=$15`,
      [...values, id],
    );
  } else {
    await query(
      `INSERT INTO opportunities (type, titre, public, quartier_id, lieu, description, organisation, conditions, contact, lien, date_limite, date_evenement, verifie_le, publiee)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      values,
    );
  }
  await audit(user.id, id ? 'modification' : 'creation', `opportunity:${id ?? 'nouvelle'}`, { titre });
  back('/admin/opportunites', 'Annonce enregistrée.');
}

// ---------- Formations (catalogue unique) ----------
// Leçons : un bloc par leçon, séparés par une ligne « --- » ; la première ligne du bloc est le titre.
// Quiz : un bloc par question ; 1re ligne = question, puis les choix (la bonne réponse commence par « * »), puis « > explication » facultatif.
function parseLecons(raw: string) {
  return raw
    .split(/^---\s*$/m)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const [titre, ...rest] = b.split('\n');
      return { titre: titre.trim(), contenu: rest.join('\n').trim() };
    })
    .filter((l) => l.titre && l.contenu);
}

function parseQuiz(raw: string) {
  return raw
    .split(/^---\s*$/m)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const ls = lines(b);
      const question = ls[0];
      const explication = ls.find((l) => l.startsWith('>'))?.slice(1).trim() ?? null;
      const opts = ls.slice(1).filter((l) => !l.startsWith('>'));
      const bonne = opts.findIndex((o) => o.startsWith('*'));
      return { question, choix: opts.map((o) => o.replace(/^\*\s*/, '')), bonne, explication };
    })
    .filter((q) => q.question && q.choix.length >= 2 && q.bonne >= 0);
}

export async function enregistrerFormation(fd: FormData) {
  const user = await requireUser('formations');
  const id = num(fd, 'id') || null;
  const retour = id ? `/admin/formations/${id}` : '/admin/formations/nouveau';
  const requis = ['titre', 'sujet', 'niveau', 'resume', 'public_cible', 'prerequis', 'objectifs', 'modalite', 'calendrier', 'lieu', 'animateurs', 'evaluation', 'accompagnement', 'auteur'];
  const manquants = requis.filter((k) => !str(fd, k));
  if (manquants.length || !(str(fd, 'sujet') in SUJETS) || !num(fd, 'duree_minutes')) {
    back(retour, 'Les 9 attributs obligatoires de la fiche, le titre, le sujet, la durée et l’auteur doivent être renseignés.');
  }
  const lecons = parseLecons(str(fd, 'lecons'));
  const quiz = parseQuiz(str(fd, 'quiz'));
  if (!lecons.length) back(retour, 'Ajoutez au moins une leçon (titre sur la première ligne, puis le contenu).');

  const slug =
    str(fd, 'slug') ||
    str(fd, 'titre')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const values = [
      str(fd, 'titre'), str(fd, 'sujet'), fd.get('digital') === 'on', str(fd, 'niveau'), str(fd, 'resume'),
      str(fd, 'public_cible'), str(fd, 'prerequis'), str(fd, 'objectifs'), str(fd, 'modalite'), num(fd, 'duree_minutes'),
      str(fd, 'calendrier'), str(fd, 'lieu'), str(fd, 'animateurs'), str(fd, 'evaluation'), str(fd, 'accompagnement'),
      str(fd, 'auteur'), num(fd, 'places') || null, fd.get('publiee') === 'on', user.id,
    ];
    let formationId = id;
    if (id) {
      await client.query(
        `UPDATE formations SET titre=$1, sujet=$2, digital=$3, niveau=$4, resume=$5, public_cible=$6, prerequis=$7, objectifs=$8, modalite=$9,
           duree_minutes=$10, calendrier=$11, lieu=$12, animateurs=$13, evaluation=$14, accompagnement=$15, auteur=$16, places=$17, publiee=$18,
           validee_par=$19, updated_at=now() WHERE id=$20`,
        [...values, id],
      );
    } else {
      const { rows } = await client.query(
        `INSERT INTO formations (titre, sujet, digital, niveau, resume, public_cible, prerequis, objectifs, modalite, duree_minutes, calendrier, lieu,
           animateurs, evaluation, accompagnement, auteur, places, publiee, validee_par, slug)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING id`,
        [...values, slug],
      );
      formationId = rows[0].id;
    }
    const per = Math.max(1, Math.round(num(fd, 'duree_minutes') / lecons.length));
    await client.query('DELETE FROM lessons WHERE formation_id = $1', [formationId]);
    for (const [i, l] of lecons.entries()) {
      await client.query('INSERT INTO lessons (formation_id, ordre, titre, contenu, duree_minutes) VALUES ($1,$2,$3,$4,$5)', [formationId, i + 1, l.titre, l.contenu, per]);
    }
    await client.query('DELETE FROM quiz_questions WHERE formation_id = $1', [formationId]);
    for (const [i, q] of quiz.entries()) {
      await client.query('INSERT INTO quiz_questions (formation_id, ordre, question, choix, bonne_reponse, explication) VALUES ($1,$2,$3,$4,$5,$6)', [
        formationId, i + 1, q.question, JSON.stringify(q.choix), q.bonne, q.explication,
      ]);
    }
    await client.query('COMMIT');
    await audit(user.id, id ? 'modification' : 'creation', `formation:${formationId}`);
  } catch (err) {
    await client.query('ROLLBACK');
    const msg = (err as { code?: string }).code === '23505' ? 'Une formation avec ce titre existe déjà.' : 'Enregistrement impossible.';
    back(retour, msg);
  } finally {
    client.release();
  }
  back('/admin/formations', 'Formation enregistrée.');
}

// ---------- Signalements ----------
export async function traiterSignalement(fd: FormData) {
  const user = await requireUser('signalements');
  const id = num(fd, 'id');
  const statut = str(fd, 'statut');
  if (!['traite', 'rejete'].includes(statut)) return;
  await query('UPDATE reports SET statut = $1, reponse = $2, traite_par = $3, traite_le = now() WHERE id = $4', [statut, optStr(fd, 'reponse'), user.id, id]);
  await audit(user.id, 'signalement', `report:${id}`, { statut });
  back('/admin/signalements', 'Signalement traité.');
}

// ---------- Utilisateurs ----------
export async function creerUtilisateur(fd: FormData) {
  const user = await requireUser('utilisateurs');
  const email = str(fd, 'email').toLowerCase();
  const nom = str(fd, 'nom');
  const role = str(fd, 'role');
  const password = String(fd.get('password') ?? '');
  if (!email.includes('@') || !nom || !(role in ROLES)) back('/admin/utilisateurs', 'E-mail, nom et rôle sont obligatoires.');
  if (password.length < 10) back('/admin/utilisateurs', 'Le mot de passe doit contenir au moins 10 caractères.');
  if (email.length > 254 || nom.length > 80 || password.length > 200) back('/admin/utilisateurs', 'E-mail, nom ou mot de passe trop long.');
  const existant = await one<{ id: number }>('SELECT id FROM users WHERE email = $1', [email]);
  const row = await one<{ id: number }>(
    `INSERT INTO users (email, nom, password_hash, role) VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO UPDATE SET nom = EXCLUDED.nom, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, actif = true
     RETURNING id`,
    [email, nom, await bcrypt.hash(password, 12), role],
  );
  // Un compte modifié (mot de passe ou rôle) doit se reconnecter : ses anciennes sessions sont coupées.
  if (existant) await query('DELETE FROM sessions WHERE user_id = $1', [row!.id]);
  await audit(user.id, existant ? 'habilitation_modifiee' : 'habilitation', `user:${email}`, { role });
  back('/admin/utilisateurs', existant ? `Compte ${email} existant : mot de passe et rôle remplacés, sessions fermées.` : `Compte ${email} créé.`);
}

export async function basculerUtilisateur(fd: FormData) {
  const user = await requireUser('utilisateurs');
  const id = num(fd, 'id');
  if (id === user.id) back('/admin/utilisateurs', 'Vous ne pouvez pas désactiver votre propre compte.');
  await query('UPDATE users SET actif = NOT actif WHERE id = $1', [id]);
  await query('DELETE FROM sessions WHERE user_id = $1', [id]);
  await audit(user.id, 'habilitation', `user:${id}`, { bascule: true });
  back('/admin/utilisateurs', 'Compte mis à jour.');
}

export { fail };

// ---------- Annuaire des artisans et commerçants ----------
export async function modererPro(fd: FormData) {
  const user = await requireUser('annuaire');
  const id = num(fd, 'id');
  const decision = str(fd, 'decision');
  const motif = optStr(fd, 'motif');
  if (!id || !['publiee', 'masquee'].includes(decision)) return;
  if (decision === 'masquee' && !motif) back(`/admin/annuaire/${id}`, 'Indiquez un motif pour masquer une fiche.');
  await query('UPDATE annuaire SET moderation = $1, moderation_motif = $2, updated_at = now() WHERE id = $3', [decision, motif, id]);
  await audit(user.id, decision === 'publiee' ? 'publication' : 'masquage', `pro:${id}`, { motif });
  back(cheminAdmin(str(fd, 'retour'), `/admin/annuaire/${id}`), decision === 'publiee' ? 'Fiche publiée dans l’annuaire.' : 'Fiche masquée.');
}

export async function verifierPro(fd: FormData) {
  const user = await requireUser('verifier');
  const id = num(fd, 'id');
  if (!id) return;
  const verifie = str(fd, 'verifie') === 'oui';
  const note = optStr(fd, 'verification_note');
  if (verifie && !note) back(`/admin/annuaire/${id}`, 'Décrivez le contrôle effectué (visite, appel, pièce vue) avant d’attribuer le badge.');
  if (verifie) {
    await query(
      'UPDATE annuaire SET verifie = true, verifie_le = current_date, verifie_par = $2, verification_note = $3, updated_at = now() WHERE id = $1',
      [id, user.id, note],
    );
  } else {
    await query('UPDATE annuaire SET verifie = false, verifie_le = NULL, verifie_par = NULL, verification_note = $2, updated_at = now() WHERE id = $1', [id, note]);
  }
  await audit(user.id, verifie ? 'verification' : 'retrait_verification', `pro:${id}`, { note });
  back(`/admin/annuaire/${id}`, verifie ? 'Badge « Vérifié » attribué.' : 'Badge « Vérifié » retiré.');
}

export async function enregistrerPro(fd: FormData) {
  const user = await requireUser('annuaire');
  const id = num(fd, 'id');
  if (!id) return;
  const categorie = str(fd, 'categorie');
  const champs = ['nom', 'responsable', 'metier', 'description', 'telephone'].map((k) => str(fd, k));
  if (champs.some((v) => !v) || !(categorie in ANNUAIRE_CATEGORIES)) {
    back(`/admin/annuaire/${id}`, 'Nom, responsable, métier, catégorie, description et téléphone sont obligatoires.');
  }
  const nbPhotos = (await one<{ n: number }>('SELECT count(*)::int AS n FROM annuaire_photos WHERE annuaire_id = $1', [id]))!.n;
  const { photos, erreur } = await lirePhotos(fd, 'photos', nbPhotos);
  if (erreur) back(`/admin/annuaire/${id}`, erreur);
  const [nom, responsable, metier, description, telephone] = champs;
  await query(
    `UPDATE annuaire SET nom=$1, responsable=$2, metier=$3, categorie=$4, quartier_id=$5, adresse=$6, description=$7, telephone=$8,
       whatsapp=$9, horaires=$10, updated_at=now() WHERE id=$11`,
    [nom, responsable, metier, categorie, num(fd, 'quartier_id') || null, optStr(fd, 'adresse'), description, telephone,
     fd.get('whatsapp') === 'on', optStr(fd, 'horaires'), id],
  );
  for (const [i, p] of photos.entries()) {
    await query('INSERT INTO annuaire_photos (annuaire_id, type_mime, contenu, ordre) VALUES ($1,$2,$3,$4)', [id, p.type_mime, p.contenu, nbPhotos + i]);
  }
  await audit(user.id, 'modification', `pro:${id}`, { photos_ajoutees: photos.length });
  back(`/admin/annuaire/${id}`, 'Fiche enregistrée.');
}

export async function supprimerPhotoPro(fd: FormData) {
  const user = await requireUser('annuaire');
  const id = num(fd, 'id');
  const photo = num(fd, 'photo');
  if (!id || !photo) return;
  await query('DELETE FROM annuaire_photos WHERE id = $1 AND annuaire_id = $2', [photo, id]);
  await audit(user.id, 'suppression_photo', `pro:${id}`, { photo });
  back(`/admin/annuaire/${id}`, 'Photo supprimée.');
}
