'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { query, one } from '@/lib/db';
import { charte, fail, optTxt, txt, type FormState } from '@/lib/forms';
import { IDEA_THEMES } from '@/lib/constants';
import { ensureVisitorId } from '@/lib/visitor';
import { garde, incrementer, ipHachee } from '@/lib/securite';

const IdeaSchema = z.object({
  titre: txt(8, 120, 'Le titre'),
  probleme: txt(20, 1500, 'La description du besoin'),
  solution: optTxt(1500, 'La solution envisagée'),
  besoins: optTxt(800, 'Les besoins'),
  theme: z.enum(IDEA_THEMES as [string, ...string[]], { error: 'Choisissez un thème.' }),
  quartier_id: z.coerce.number({ error: 'Choisissez un quartier.' }).int().positive('Choisissez un quartier.').max(2_147_483_647),
  auteur_nom: txt(2, 80, 'Votre nom ou pseudonyme'),
  auteur_contact: optTxt(120, 'Le contact'),
  charte,
});

export async function deposerIdee(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = IdeaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  // Champ piège et limite d'envois par adresse IP (après validation, pour ne pas compter les erreurs de saisie).
  const bloque = await garde(fd, 'idee');
  if (bloque) return bloque;
  const d = parsed.data;

  // Dédoublonnage simple : même titre déjà déposé dans les 30 derniers jours.
  const doublon = await one<{ reference: string }>(
    `SELECT reference FROM ideas WHERE lower(titre) = lower($1) AND created_at > now() - interval '30 days'`,
    [d.titre],
  );
  if (doublon) {
    return { status: 'error', message: `Une idée avec ce titre existe déjà (${doublon.reference}). Vous pouvez la soutenir ou la commenter.` };
  }

  const row = await one<{ reference: string }>(
    `INSERT INTO ideas (titre, probleme, solution, besoins, theme, quartier_id, auteur_nom, auteur_contact, charte_acceptee)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true) RETURNING reference`,
    [d.titre, d.probleme, d.solution, d.besoins, d.theme, d.quartier_id, d.auteur_nom, d.auteur_contact],
  );
  revalidatePath('/admin');
  return {
    status: 'success',
    message: `Merci ! Votre idée ${row!.reference} a bien été reçue.`,
    data: { reference: row!.reference },
  };
}

export async function soutenirIdee(fd: FormData) {
  const id = Number(fd.get('idea_id'));
  if (!Number.isInteger(id) || id <= 0) return;
  // Effacer ses cookies permet de soutenir à nouveau : on plafonne à 30 soutiens par heure et par adresse IP.
  if ((await incrementer(`soutien:${await ipHachee()}`, 3600)) > 30) return;
  const visitor = await ensureVisitorId();
  const inserted = await query(
    `INSERT INTO idea_supports (idea_id, visitor_id)
     SELECT id, $2 FROM ideas WHERE id = $1 AND moderation = 'publiee'
     ON CONFLICT DO NOTHING RETURNING idea_id`,
    [id, visitor],
  );
  if (inserted.length) await query('UPDATE ideas SET soutiens = soutiens + 1 WHERE id = $1', [id]);
  const idea = await one<{ reference: string }>('SELECT reference FROM ideas WHERE id = $1', [id]);
  revalidatePath('/citoyen');
  if (idea) revalidatePath(`/citoyen/${idea.reference}`);
}
