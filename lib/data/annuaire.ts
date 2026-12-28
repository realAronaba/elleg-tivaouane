import 'server-only';
import { one, query } from '../db';

export type FichePro = {
  id: number;
  reference: string;
  nom: string;
  responsable: string;
  metier: string;
  categorie: string;
  quartier_id: number | null;
  quartier: string | null;
  adresse: string | null;
  description: string;
  telephone: string;
  whatsapp: boolean;
  horaires: string | null;
  moderation: 'en_attente' | 'publiee' | 'masquee';
  moderation_motif: string | null;
  verifie: boolean;
  verifie_le: Date | null;
  verificateur: string | null;
  verification_note: string | null;
  created_at: Date;
  photos: number[];
};

const SELECT = `
  SELECT a.id, a.reference, a.nom, a.responsable, a.metier, a.categorie, a.quartier_id, q.nom AS quartier, a.adresse,
         a.description, a.telephone, a.whatsapp, a.horaires, a.moderation, a.moderation_motif,
         a.verifie, a.verifie_le, u.nom AS verificateur, a.verification_note, a.created_at,
         coalesce((SELECT array_agg(p.id ORDER BY p.ordre, p.id) FROM annuaire_photos p WHERE p.annuaire_id = a.id), '{}') AS photos
  FROM annuaire a
  LEFT JOIN quartiers q ON q.id = a.quartier_id
  LEFT JOIN users u ON u.id = a.verifie_par`;

export async function listAnnuaire(opts: { q?: string; categorie?: string; quartier?: number; verifies?: boolean; moderation?: string; all?: boolean; limite?: number }) {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, v: unknown) => {
    params.push(v);
    where.push(sql.replace('$?', `$${params.length}`));
  };
  if (!opts.all) where.push(`a.moderation = 'publiee'`);
  else if (opts.moderation) add('a.moderation = $?', opts.moderation);
  if (opts.categorie) add('a.categorie = $?', opts.categorie);
  if (opts.quartier) add('a.quartier_id = $?', opts.quartier);
  if (opts.verifies) where.push('a.verifie');
  if (opts.q) {
    params.push(opts.q);
    const n = params.length;
    where.push(`(a.recherche @@ websearch_to_tsquery('french', $${n}) OR a.nom ILIKE '%' || $${n} || '%' OR a.metier ILIKE '%' || $${n} || '%')`);
  }
  params.push(opts.limite ?? null); // LIMIT NULL = sans limite
  const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY ${opts.all ? "(a.moderation = 'en_attente') DESC, a.created_at DESC" : 'a.verifie DESC, a.nom'} LIMIT $${params.length}`;
  return query<FichePro>(sql, params);
}

export const getFichePro = (id: number) => one<FichePro>(`${SELECT} WHERE a.id = $1`, [id]);

export const countAnnuaire = async () =>
  (await one<{ publiees: number; verifiees: number; attente: number }>(
    `SELECT count(*) FILTER (WHERE moderation = 'publiee')::int AS publiees,
            count(*) FILTER (WHERE moderation = 'publiee' AND verifie)::int AS verifiees,
            count(*) FILTER (WHERE moderation = 'en_attente')::int AS attente
     FROM annuaire`,
  ))!;

export const getPhoto = (id: number) =>
  one<{ type_mime: string; contenu: Buffer; moderation: string }>(
    `SELECT p.type_mime, p.contenu, a.moderation FROM annuaire_photos p JOIN annuaire a ON a.id = p.annuaire_id WHERE p.id = $1`,
    [id],
  );

/** Numéro au format international pour les liens tel: et WhatsApp (Sénégal par défaut). */
export function numeroInternational(tel: string) {
  const d = tel.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d.slice(1);
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('221')) return d;
  return '221' + d;
}
