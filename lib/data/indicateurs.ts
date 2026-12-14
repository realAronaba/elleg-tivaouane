import 'server-only';
import { one, query } from '../db';

// Indicateurs agrégés et anonymes (section 10 du cahier des charges).
export async function getIndicateurs() {
  const g = await one<{
    idees_total: number; idees_publiees: number; idees_decidees: number; idees_retenues: number; idees_motivees: number;
    soutiens: number; commentaires: number; reflexions: number; syntheses: number;
    inscrits: number; termines: number; participants: number;
    eval_avant: number | null; eval_apres: number | null; connect_avant: number | null; connect_apres: number | null; quiz_moy: number | null;
    signalements: number; signalements_traites: number; delai_moyen_jours: number | null;
  }>(`SELECT
      (SELECT count(*)::int FROM ideas) AS idees_total,
      (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee') AS idees_publiees,
      (SELECT count(*)::int FROM ideas WHERE statut IN ('retenue','non_retenue','a_reformuler')) AS idees_decidees,
      (SELECT count(*)::int FROM ideas WHERE statut = 'retenue') AS idees_retenues,
      (SELECT count(*)::int FROM ideas WHERE statut IN ('retenue','non_retenue','a_reformuler') AND reponse_texte IS NOT NULL) AS idees_motivees,
      (SELECT count(*)::int FROM idea_supports) AS soutiens,
      (SELECT count(*)::int FROM comments WHERE moderation = 'publiee') AS commentaires,
      (SELECT count(*)::int FROM reflections WHERE moderation = 'publiee') AS reflexions,
      (SELECT count(*)::int FROM reflections WHERE statut <> 'en_debat') AS syntheses,
      (SELECT count(*)::int FROM enrollments) AS inscrits,
      (SELECT count(*)::int FROM enrollments WHERE termine_le IS NOT NULL) AS termines,
      (SELECT count(DISTINCT v)::int FROM (SELECT visitor_id AS v FROM enrollments WHERE visitor_id IS NOT NULL UNION SELECT visitor_id FROM idea_supports) x) AS participants,
      (SELECT round(avg(auto_eval_avant), 1)::float FROM enrollments WHERE auto_eval_apres IS NOT NULL) AS eval_avant,
      (SELECT round(avg(auto_eval_apres), 1)::float FROM enrollments WHERE auto_eval_apres IS NOT NULL) AS eval_apres,
      (SELECT round(avg(e.auto_eval_avant), 1)::float FROM enrollments e JOIN formations f ON f.id = e.formation_id WHERE f.digital AND e.auto_eval_apres IS NOT NULL) AS connect_avant,
      (SELECT round(avg(e.auto_eval_apres), 1)::float FROM enrollments e JOIN formations f ON f.id = e.formation_id WHERE f.digital AND e.auto_eval_apres IS NOT NULL) AS connect_apres,
      (SELECT round(avg(quiz_score::numeric / nullif(quiz_total, 0)) * 100)::float FROM enrollments WHERE quiz_total > 0) AS quiz_moy,
      (SELECT count(*)::int FROM reports) AS signalements,
      (SELECT count(*)::int FROM reports WHERE statut <> 'ouvert') AS signalements_traites,
      (SELECT round(avg(extract(epoch FROM decided_at - created_at) / 86400))::float FROM ideas WHERE decided_at IS NOT NULL) AS delai_moyen_jours`);

  const quartiers = await query<{ quartier: string; idees: number; retenues: number; inscrits: number }>(`
    SELECT q.nom AS quartier,
      (SELECT count(*)::int FROM ideas i WHERE i.quartier_id = q.id) AS idees,
      (SELECT count(*)::int FROM ideas i WHERE i.quartier_id = q.id AND i.statut = 'retenue') AS retenues,
      (SELECT count(*)::int FROM enrollments e WHERE e.quartier_id = q.id) AS inscrits
    FROM quartiers q ORDER BY q.nom`);

  const themes = await query<{ theme: string; idees: number }>(
    `SELECT theme, count(*)::int AS idees FROM ideas GROUP BY theme ORDER BY idees DESC`,
  );

  const formations = await query<{ titre: string; inscrits: number; termines: number; avant: number | null; apres: number | null }>(`
    SELECT f.titre, count(e.id)::int AS inscrits, count(e.termine_le)::int AS termines,
      round(avg(e.auto_eval_avant) FILTER (WHERE e.auto_eval_apres IS NOT NULL), 1)::float AS avant,
      round(avg(e.auto_eval_apres), 1)::float AS apres
    FROM formations f LEFT JOIN enrollments e ON e.formation_id = f.id GROUP BY f.id ORDER BY f.titre`);

  return { g: g!, quartiers, themes, formations };
}

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
