'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { one, query } from '@/lib/db';
import { fail, optTxt, txt, type FormState } from '@/lib/forms';
import { getEnrollmentForVisitor, getFormationById, getQuestions } from '@/lib/data/formations';
import { ensureVisitorId, getVisitorId } from '@/lib/visitor';

function newCode() {
  // Code lisible sans caractères ambigus (0/O, 1/I).
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  return 'ACA-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

const InscriptionSchema = z.object({
  formation_id: z.coerce.number().int().positive(),
  nom: txt(2, 80, 'Votre nom ou pseudonyme'),
  contact: optTxt(120, 'Le contact'),
  quartier_id: z.coerce.number().int().positive().optional().or(z.literal('').transform(() => undefined)),
  auto_eval_avant: z.coerce.number().int().min(1, 'Indiquez votre niveau actuel.').max(5),
  consentement: z.literal('on', { error: 'Merci d’accepter l’utilisation de vos données pour le suivi.' }),
});

// Inscription « en 2 clics » : nom + auto-évaluation, sans création de compte.
export async function inscrire(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = InscriptionSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const d = parsed.data;
  const formation = await getFormationById(d.formation_id);
  if (!formation || !formation.publiee) return { status: 'error', message: 'Cette formation n’est plus disponible.' };
  if (formation.places && formation.nb_inscrits >= formation.places && formation.modalite !== 'distanciel') {
    return { status: 'error', message: 'Les places pour les séances accompagnées sont complètes. Les leçons restent accessibles en ligne.' };
  }

  const visitor = await ensureVisitorId();
  const existing = await getEnrollmentForVisitor(formation.id, visitor);
  if (!existing) {
    await query(
      `INSERT INTO enrollments (code, formation_id, nom, contact, quartier_id, visitor_id, auto_eval_avant, consentement)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true)`,
      [newCode(), formation.id, d.nom, d.contact, d.quartier_id ?? null, visitor, d.auto_eval_avant],
    );
  }
  revalidatePath('/academy');
  redirect(`/academy/${formation.slug}/lecon/1`);
}

export async function terminerLecon(fd: FormData) {
  const formationId = Number(fd.get('formation_id'));
  const ordre = Number(fd.get('ordre'));
  const slug = String(fd.get('slug'));
  const total = Number(fd.get('total'));
  const enrollment = await getEnrollmentForVisitor(formationId, await getVisitorId());
  if (enrollment && !enrollment.lecons_terminees.includes(ordre)) {
    await query('UPDATE enrollments SET lecons_terminees = array_append(lecons_terminees, $1) WHERE id = $2', [ordre, enrollment.id]);
  }
  revalidatePath(`/academy/${slug}`);
  revalidatePath('/academy');
  redirect(ordre >= total ? `/academy/${slug}/quiz` : `/academy/${slug}/lecon/${ordre + 1}`);
}

export type QuizState = FormState & { resultats?: { ok: boolean; bonne: number }[]; score?: number; total?: number; code?: string };

export async function corrigerQuiz(_: QuizState, fd: FormData): Promise<QuizState> {
  const formationId = Number(fd.get('formation_id'));
  const questions = await getQuestions(formationId);
  if (!questions.length) return { status: 'error', message: 'Quiz introuvable.' };

  const reponses = questions.map((q) => fd.get(`q${q.id}`));
  if (reponses.some((r) => r === null)) return { status: 'error', message: 'Répondez à toutes les questions avant de valider.' };

  const resultats = questions.map((q, i) => ({ ok: Number(reponses[i]) === q.bonne_reponse, bonne: q.bonne_reponse }));
  const score = resultats.filter((r) => r.ok).length;
  const autoEval = Number(fd.get('auto_eval_apres')) || null;

  const enrollment = await getEnrollmentForVisitor(formationId, await getVisitorId());
  let code: string | undefined;
  if (enrollment) {
    const lessons = await one<{ n: number }>('SELECT count(*)::int AS n FROM lessons WHERE formation_id = $1', [formationId]);
    const reussi = score / questions.length >= 0.5 && enrollment.lecons_terminees.length >= (lessons?.n ?? 0);
    await query(
      `UPDATE enrollments SET quiz_score = GREATEST(coalesce(quiz_score, 0), $1), quiz_total = $2,
         auto_eval_apres = coalesce($3, auto_eval_apres),
         termine_le = CASE WHEN $4 THEN coalesce(termine_le, now()) ELSE termine_le END
       WHERE id = $5`,
      [score, questions.length, autoEval, reussi, enrollment.id],
    );
    if (reussi) code = enrollment.code;
  }
  revalidatePath('/academy');
  return {
    status: 'success',
    message: `Vous avez ${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''} sur ${questions.length}.`,
    resultats,
    score,
    total: questions.length,
    code,
  };
}
