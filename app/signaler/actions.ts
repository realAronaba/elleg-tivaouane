'use server';

import { z } from 'zod';
import { query } from '@/lib/db';
import { fail, optTxt, type FormState } from '@/lib/forms';
import { REPORT_CIBLES, REPORT_MOTIFS } from '@/lib/constants';

const Schema = z.object({
  cible_type: z.enum(Object.keys(REPORT_CIBLES) as [string, ...string[]]),
  cible_id: z.coerce.number().int().positive(),
  motif: z.enum(Object.keys(REPORT_MOTIFS) as [string, ...string[]], { error: 'Choisissez un motif.' }),
  details: optTxt(1500, 'Les précisions'),
  contact: optTxt(120, 'Le contact'),
});

export async function signaler(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = Schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const d = parsed.data;
  await query('INSERT INTO reports (cible_type, cible_id, motif, details, contact) VALUES ($1,$2,$3,$4,$5)', [
    d.cible_type,
    d.cible_id,
    d.motif,
    d.details,
    d.contact,
  ]);
  return { status: 'success', message: 'Merci, votre signalement a été transmis à l’équipe.' };
}
