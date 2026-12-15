'use server';

import { z } from 'zod';
import { one, query } from '@/lib/db';
import { charte, fail, txt, type FormState } from '@/lib/forms';
import { garde } from '@/lib/securite';

const CommentSchema = z.object({
  cible_type: z.enum(['idea', 'reflection']),
  cible_id: z.coerce.number().int().positive().max(2_147_483_647),
  auteur_nom: txt(2, 80, 'Votre nom ou pseudonyme'),
  contenu: txt(5, 1200, 'Votre message'),
  charte,
});

// Commentaires (Citoyen) et contributions (Cap sur Demain) : publiés après modération.
export async function commenter(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = CommentSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  // Champ piège et limite d'envois par adresse IP (après validation, pour ne pas compter les erreurs de saisie).
  const bloque = await garde(fd, 'commentaire');
  if (bloque) return bloque;
  const d = parsed.data;
  const table = d.cible_type === 'idea' ? 'ideas' : 'reflections';
  const cible = await one(`SELECT id FROM ${table} WHERE id = $1 AND moderation = 'publiee'`, [d.cible_id]);
  if (!cible) return { status: 'error', message: 'Cette contribution n’est plus disponible.' };
  await query('INSERT INTO comments (cible_type, cible_id, auteur_nom, contenu) VALUES ($1,$2,$3,$4)', [
    d.cible_type,
    d.cible_id,
    d.auteur_nom,
    d.contenu,
  ]);
  return { status: 'success', message: 'Merci ! Votre message sera visible après relecture par l’équipe de modération.' };
}
