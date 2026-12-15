'use server';

import { z } from 'zod';
import { query } from '@/lib/db';
import { charte, fail, optTxt, txt, type FormState } from '@/lib/forms';
import { REFLECTION_THEMES } from '@/lib/constants';
import { garde } from '@/lib/securite';

const Schema = z.object({
  theme: z.enum(Object.keys(REFLECTION_THEMES) as [string, ...string[]], { error: 'Choisissez un thème.' }),
  type: z.enum(['reflexion', 'proposition'], { error: 'Choisissez le type de contribution.' }),
  titre: txt(8, 140, 'Le titre'),
  contenu: txt(30, 3000, 'Votre texte'),
  auteur_nom: txt(2, 80, 'Votre nom, pseudonyme ou collectif'),
  auteur_contact: optTxt(120, 'Le contact'),
  quartier_id: z.coerce.number().int().positive().max(2_147_483_647).optional().or(z.literal('').transform(() => undefined)),
  charte,
});

export async function partagerReflexion(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = Schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  // Champ piège et limite d'envois par adresse IP (après validation, pour ne pas compter les erreurs de saisie).
  const bloque = await garde(fd, 'reflexion');
  if (bloque) return bloque;
  const d = parsed.data;
  await query(
    `INSERT INTO reflections (theme, type, titre, contenu, auteur_nom, auteur_contact, quartier_id, charte_acceptee)
     VALUES ($1,$2,$3,$4,$5,$6,$7,true)`,
    [d.theme, d.type, d.titre, d.contenu, d.auteur_nom, d.auteur_contact, d.quartier_id ?? null],
  );
  return { status: 'success', message: 'Merci pour votre contribution !' };
}
