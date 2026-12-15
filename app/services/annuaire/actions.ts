'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { ANNUAIRE_CATEGORIES } from '@/lib/constants';
import { fail, formObject, optTxt, txt, type FormState } from '@/lib/forms';
import { lirePhotos } from '@/lib/photos';
import { garde } from '@/lib/securite';

const Schema = z.object({
  nom: txt(2, 100, 'Le nom de l’activité'),
  responsable: txt(2, 80, 'Le nom du responsable'),
  metier: txt(2, 80, 'Le métier'),
  categorie: z.enum(Object.keys(ANNUAIRE_CATEGORIES) as [string, ...string[]], { error: 'Choisissez une catégorie.' }),
  quartier_id: z.coerce.number({ error: 'Choisissez un quartier.' }).int().positive('Choisissez un quartier.').max(2_147_483_647),
  adresse: optTxt(160, 'L’adresse'),
  description: txt(20, 800, 'La description'),
  telephone: z
    .string({ error: 'Le téléphone est obligatoire.' })
    .trim()
    .regex(/^\+?[\d\s.-]{9,20}$/, 'Indiquez un numéro de téléphone valide (ex. 77 123 45 67).'),
  whatsapp: z.literal('on').optional(),
  horaires: optTxt(120, 'Les horaires'),
  consentement: z.literal('on', { error: 'Vous devez confirmer être responsable de l’activité ou avoir son accord.' }),
  charte: z.literal('on', { error: 'Vous devez accepter la charte de participation.' }),
});

export async function inscrireActivite(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = Schema.safeParse(formObject(fd));
  if (!parsed.success) return fail(parsed.error);
  // Champ piège et limite d'envois par adresse IP (après validation, pour ne pas compter les erreurs de saisie).
  const bloque = await garde(fd, 'annuaire');
  if (bloque) return bloque;
  const d = parsed.data;
  const { photos, erreur } = await lirePhotos(fd);
  if (erreur) return { status: 'error', message: 'Merci de corriger les points suivants :', fieldErrors: { photos: erreur } };

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const doublon = await client.query<{ reference: string }>(
      `SELECT reference FROM annuaire WHERE regexp_replace(telephone, '\\D', '', 'g') = regexp_replace($1, '\\D', '', 'g') AND lower(nom) = lower($2) AND moderation <> 'masquee'`,
      [d.telephone, d.nom],
    );
    if (doublon.rows[0]) {
      await client.query('ROLLBACK');
      return { status: 'error', message: `Cette activité est déjà inscrite (${doublon.rows[0].reference}).` };
    }
    const { rows } = await client.query<{ id: number; reference: string }>(
      `INSERT INTO annuaire (nom, responsable, metier, categorie, quartier_id, adresse, description, telephone, whatsapp, horaires, consentement)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true) RETURNING id, reference`,
      [d.nom, d.responsable, d.metier, d.categorie, d.quartier_id, d.adresse, d.description, d.telephone, !!d.whatsapp, d.horaires],
    );
    for (const [i, p] of photos.entries()) {
      await client.query('INSERT INTO annuaire_photos (annuaire_id, type_mime, contenu, ordre) VALUES ($1,$2,$3,$4)', [rows[0].id, p.type_mime, p.contenu, i]);
    }
    await client.query('COMMIT');
    revalidatePath('/admin');
    return {
      status: 'success',
      message: `Merci ! Votre activité est enregistrée sous la référence ${rows[0].reference}.`,
      data: { reference: rows[0].reference },
    };
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
