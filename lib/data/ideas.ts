import 'server-only';
import { one, query } from '../db';
import type { IdeaStatut } from '../constants';

export type Idea = {
  id: number;
  reference: string;
  titre: string;
  probleme: string;
  solution: string | null;
  besoins: string | null;
  theme: string;
  quartier: string | null;
  quartier_id: number | null;
  auteur_nom: string;
  auteur_contact: string | null;
  statut: IdeaStatut;
  moderation: 'en_attente' | 'publiee' | 'masquee';
  moderation_motif: string | null;
  reponse_titre: string | null;
  reponse_texte: string | null;
  soutiens: number;
  created_at: Date;
  updated_at: Date;
  decided_at: Date | null;
  nb_commentaires: number;
};

const SELECT = `
  SELECT i.*, q.nom AS quartier,
    (SELECT count(*)::int FROM comments c WHERE c.cible_type = 'idea' AND c.cible_id = i.id AND c.moderation = 'publiee') AS nb_commentaires
  FROM ideas i LEFT JOIN quartiers q ON q.id = i.quartier_id`;

// Groupes de filtres affichés sur la page Citoyen.
export const GROUPES: Record<string, { label: string; statuts: IdeaStatut[] }> = {
  discussion: { label: 'En discussion', statuts: ['deposee', 'en_discussion'] },
  etude: { label: 'À l’étude', statuts: ['a_l_etude', 'a_reformuler'] },
  retenues: { label: 'Retenues', statuts: ['retenue'] },
  'non-retenues': { label: 'Non retenues', statuts: ['non_retenue'] },
};

export async function listPublicIdeas(opts: { groupe?: string; quartierId?: number; limite?: number }) {
  const where = ["i.moderation = 'publiee'"];
  const params: unknown[] = [];
  const g = opts.groupe ? GROUPES[opts.groupe] : undefined;
  if (g) {
    params.push(g.statuts);
    where.push(`i.statut = ANY($${params.length})`);
  }
  if (opts.quartierId) {
    params.push(opts.quartierId);
    where.push(`i.quartier_id = $${params.length}`);
  }
  params.push(opts.limite ?? null); // LIMIT NULL = sans limite
  return query<Idea>(`${SELECT} WHERE ${where.join(' AND ')} ORDER BY i.updated_at DESC LIMIT $${params.length}`, params);
}

export async function countPublicIdeas(quartierId?: number) {
  const rows = await query<{ statut: IdeaStatut; n: number }>(
    `SELECT statut, count(*)::int AS n FROM ideas WHERE moderation = 'publiee' ${quartierId ? 'AND quartier_id = $1' : ''} GROUP BY statut`,
    quartierId ? [quartierId] : [],
  );
  const by = Object.fromEntries(rows.map((r) => [r.statut, r.n])) as Partial<Record<IdeaStatut, number>>;
  const total = rows.reduce((s, r) => s + r.n, 0);
  const groupes: Record<string, number> = Object.fromEntries(
    Object.entries(GROUPES).map(([k, g]) => [k, g.statuts.reduce((s, st) => s + (by[st] ?? 0), 0)]),
  );
  return { total, groupes };
}

export const getIdeaByRef = (ref: string) => one<Idea>(`${SELECT} WHERE i.reference = $1`, [ref.toUpperCase()]);
export const getIdea = (id: number) => one<Idea>(`${SELECT} WHERE i.id = $1`, [id]);

export type Qualification = { criteres: Record<string, number>; avis: string | null; decision: string; created_at: Date; auteur: string | null };
export const getQualifications = (ideaId: number) =>
  query<Qualification>(
    `SELECT q.criteres, q.avis, q.decision, q.created_at, u.nom AS auteur FROM idea_qualifications q
     LEFT JOIN users u ON u.id = q.user_id WHERE q.idea_id = $1 ORDER BY q.created_at DESC`,
    [ideaId],
  );

export type Comment = { id: number; auteur_nom: string; contenu: string; created_at: Date };
export const getPublicComments = (type: 'idea' | 'reflection', id: number) =>
  query<Comment>(
    `SELECT id, auteur_nom, contenu, created_at FROM comments WHERE cible_type = $1 AND cible_id = $2 AND moderation = 'publiee' ORDER BY created_at`,
    [type, id],
  );
