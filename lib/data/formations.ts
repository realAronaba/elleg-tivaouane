import 'server-only';
import { one, query } from '../db';

export type Formation = {
  id: number;
  slug: string;
  titre: string;
  sujet: string;
  digital: boolean;
  niveau: string;
  resume: string;
  public_cible: string;
  prerequis: string;
  objectifs: string;
  modalite: 'presentiel' | 'distanciel' | 'hybride';
  duree_minutes: number;
  calendrier: string;
  lieu: string;
  animateurs: string;
  evaluation: string;
  accompagnement: string;
  auteur: string;
  places: number | null;
  publiee: boolean;
  nb_lecons: number;
  nb_inscrits: number;
};

const SELECT = `
  SELECT f.*,
    (SELECT count(*)::int FROM lessons l WHERE l.formation_id = f.id) AS nb_lecons,
    (SELECT count(*)::int FROM enrollments e WHERE e.formation_id = f.id) AS nb_inscrits
  FROM formations f`;

export async function listFormations(opts: { sujet?: string; digital?: boolean; all?: boolean } = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!opts.all) where.push('f.publiee');
  if (opts.sujet) {
    params.push(opts.sujet);
    where.push(`f.sujet = $${params.length}`);
  }
  if (opts.digital) where.push('f.digital');
  return query<Formation>(`${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY f.created_at`, params);
}

export const getFormation = (slug: string) => one<Formation>(`${SELECT} WHERE f.slug = $1`, [slug]);
export const getFormationById = (id: number) => one<Formation>(`${SELECT} WHERE f.id = $1`, [id]);

export type Lesson = { id: number; ordre: number; titre: string; contenu: string; duree_minutes: number };
export const getLessons = (formationId: number) =>
  query<Lesson>('SELECT id, ordre, titre, contenu, duree_minutes FROM lessons WHERE formation_id = $1 ORDER BY ordre', [formationId]);

export type Question = { id: number; ordre: number; question: string; choix: string[]; bonne_reponse: number; explication: string | null };
export const getQuestions = (formationId: number) =>
  query<Question>('SELECT id, ordre, question, choix, bonne_reponse, explication FROM quiz_questions WHERE formation_id = $1 ORDER BY ordre', [formationId]);

export type Enrollment = {
  id: number;
  code: string;
  formation_id: number;
  nom: string;
  lecons_terminees: number[];
  auto_eval_avant: number | null;
  auto_eval_apres: number | null;
  quiz_score: number | null;
  quiz_total: number | null;
  termine_le: Date | null;
  created_at: Date;
};

export const getEnrollmentForVisitor = (formationId: number, visitorId: string | null) =>
  visitorId
    ? one<Enrollment>('SELECT * FROM enrollments WHERE formation_id = $1 AND visitor_id = $2 ORDER BY created_at DESC LIMIT 1', [formationId, visitorId])
    : Promise.resolve(null);

export const getVisitorEnrollments = (visitorId: string | null) =>
  visitorId
    ? query<Enrollment & { slug: string; titre: string; nb_lecons: number }>(
        `SELECT e.*, f.slug, f.titre, (SELECT count(*)::int FROM lessons l WHERE l.formation_id = f.id) AS nb_lecons
         FROM enrollments e JOIN formations f ON f.id = e.formation_id WHERE e.visitor_id = $1 ORDER BY e.created_at DESC`,
        [visitorId],
      )
    : Promise.resolve([]);

export const getEnrollmentByCode = (code: string) =>
  one<Enrollment & { slug: string; titre: string; nb_lecons: number; animateurs: string; duree_minutes: number; objectifs: string }>(
    `SELECT e.*, f.slug, f.titre, f.animateurs, f.duree_minutes, f.objectifs,
       (SELECT count(*)::int FROM lessons l WHERE l.formation_id = f.id) AS nb_lecons
     FROM enrollments e JOIN formations f ON f.id = e.formation_id WHERE e.code = upper($1)`,
    [code.trim()],
  );

export function progression(e: Pick<Enrollment, 'lecons_terminees'> | null, nbLecons: number) {
  if (!e || nbLecons === 0) return 0;
  return Math.round((Math.min(e.lecons_terminees.length, nbLecons) / nbLecons) * 100);
}
