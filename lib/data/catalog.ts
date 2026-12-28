import 'server-only';
import { one, query } from '../db';

// ---------- Services ----------
export type Service = {
  id: number;
  reference: string;
  titre: string;
  domaine: string;
  resume: string;
  guichet: string;
  pieces: string[];
  etapes: string[];
  horaires: string | null;
  contact: string | null;
  source: string;
  referent: string;
  verifie_le: Date;
  publiee: boolean;
};

export async function searchServices(opts: { q?: string; domaine?: string; all?: boolean }) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!opts.all) where.push('publiee');
  if (opts.domaine) {
    params.push(opts.domaine);
    where.push(`domaine = $${params.length}`);
  }
  let order = 'verifie_le DESC';
  if (opts.q) {
    params.push(opts.q);
    const p = `$${params.length}`;
    // Plein texte en français, avec repli sur une recherche partielle (ex. « naiss »).
    where.push(`(recherche @@ websearch_to_tsquery('french', ${p}) OR titre ILIKE '%' || ${p} || '%' OR resume ILIKE '%' || ${p} || '%')`);
    order = `ts_rank(recherche, websearch_to_tsquery('french', ${p})) DESC, verifie_le DESC`;
  }
  return query<Service>(`SELECT * FROM services ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`, params);
}

export const getService = (id: number) => one<Service>('SELECT * FROM services WHERE id = $1', [id]);

// ---------- Opportunités ----------
export type Opportunity = {
  id: number;
  type: 'stage' | 'emploi' | 'appel' | 'evenement';
  titre: string;
  public: string;
  quartier: string | null;
  quartier_id: number | null;
  lieu: string | null;
  description: string;
  organisation: string;
  conditions: string | null;
  contact: string;
  lien: string | null;
  date_limite: Date | null;
  date_evenement: Date | null;
  verifie_le: Date;
  publiee: boolean;
};

// Une annonce est active tant que sa date limite (ou la date de l'événement) n'est pas passée.
const ACTIVE = `coalesce(o.date_limite, o.date_evenement, current_date) >= current_date`;

export async function listOpportunities(opts: { type?: string; public?: string; all?: boolean; limite?: number }) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!opts.all) where.push('o.publiee', ACTIVE);
  if (opts.type) {
    params.push(opts.type);
    where.push(`o.type = $${params.length}`);
  }
  if (opts.public) {
    params.push(opts.public);
    where.push(`(o.public = $${params.length} OR o.public = 'tous')`);
  }
  params.push(opts.limite ?? null); // LIMIT NULL = sans limite
  return query<Opportunity>(
    `SELECT o.*, q.nom AS quartier FROM opportunities o LEFT JOIN quartiers q ON q.id = o.quartier_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY coalesce(o.date_limite, o.date_evenement) NULLS LAST LIMIT $${params.length}`,
    params,
  );
}

export async function countActiveOpportunities() {
  const rows = await query<{ type: string; n: number }>(`SELECT type, count(*)::int AS n FROM opportunities o WHERE o.publiee AND ${ACTIVE} GROUP BY type`);
  return { total: rows.reduce((s, r) => s + r.n, 0), byType: Object.fromEntries(rows.map((r) => [r.type, r.n])) as Record<string, number> };
}

export const getOpportunity = (id: number) =>
  one<Opportunity & { active: boolean }>(
    `SELECT o.*, q.nom AS quartier, (${ACTIVE}) AS active FROM opportunities o LEFT JOIN quartiers q ON q.id = o.quartier_id WHERE o.id = $1`,
    [id],
  );

// ---------- Cap sur Demain ----------
export type Reflection = {
  id: number;
  theme: string;
  type: 'reflexion' | 'proposition';
  titre: string;
  contenu: string;
  auteur_nom: string;
  quartier: string | null;
  statut: 'en_debat' | 'synthese_prete' | 'restituee';
  synthese: string | null;
  moderation: 'en_attente' | 'publiee' | 'masquee';
  moderation_motif: string | null;
  created_at: Date;
  nb_contributions: number;
};

const REFL = `
  SELECT r.*, q.nom AS quartier,
    (SELECT count(*)::int FROM comments c WHERE c.cible_type = 'reflection' AND c.cible_id = r.id AND c.moderation = 'publiee') AS nb_contributions
  FROM reflections r LEFT JOIN quartiers q ON q.id = r.quartier_id`;

export async function listReflections(opts: { theme?: string; limite?: number }) {
  const params: unknown[] = [];
  let where = "WHERE r.moderation = 'publiee'";
  if (opts.theme) {
    params.push(opts.theme);
    where += ` AND r.theme = $1`;
  }
  params.push(opts.limite ?? null); // LIMIT NULL = sans limite
  return query<Reflection>(`${REFL} ${where} ORDER BY r.created_at DESC LIMIT $${params.length}`, params);
}

export const getReflection = (id: number) => one<Reflection>(`${REFL} WHERE r.id = $1`, [id]);

// ---------- Relais ----------
export type Relais = { id: number; nom: string; quartier: string | null; adresse: string; horaires: string; contact: string | null; services: string };
export const listRelais = () =>
  query<Relais>('SELECT r.*, q.nom AS quartier FROM relais r LEFT JOIN quartiers q ON q.id = r.quartier_id ORDER BY q.nom, r.nom');
