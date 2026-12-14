'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { corrigerQuiz, type QuizState } from '../../actions';

type Q = { id: number; question: string; choix: string[]; explication: string | null };

export function QuizForm({ formationId, questions, inscrit }: { formationId: number; questions: Q[]; inscrit: boolean }) {
  const [state, action] = useActionState<QuizState, FormData>(corrigerQuiz, { status: 'idle' });
  const corrige = state.status === 'success' ? state.resultats : undefined;

  return (
    <form action={action} className="flex flex-col gap-gutter-lg">
      <input type="hidden" name="formation_id" value={formationId} />
      {questions.map((q, qi) => {
        const r = corrige?.[qi];
        return (
          <fieldset key={q.id} className="card flex flex-col gap-gutter-md">
            <legend className="sr-only">Question {qi + 1}</legend>
            <p className="font-title text-title-md">
              {qi + 1}. {q.question}
            </p>
            <div className="flex flex-col gap-gutter-sm">
              {q.choix.map((c, ci) => {
                const good = r && ci === r.bonne;
                return (
                  <label
                    key={ci}
                    className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md border font-body text-body-md cursor-pointer has-[:checked]:border-light-primary ${
                      good ? 'border-success bg-success-container' : 'border-light-outline-variant bg-light-surface-container-lowest'
                    }`}
                  >
                    <input type="radio" name={`q${q.id}`} value={ci} required disabled={!!corrige} className="text-light-primary" />
                    <span>{String.fromCharCode(65 + ci)}. {c}</span>
                  </label>
                );
              })}
            </div>
            {r && (
              <p className={`font-body text-body-sm ${r.ok ? 'text-success' : 'text-light-error'}`}>
                {r.ok ? 'Bonne réponse.' : 'Ce n’est pas la bonne réponse.'} {q.explication}
              </p>
            )}
          </fieldset>
        );
      })}

      {!corrige && (
        <fieldset className="card flex flex-col gap-gutter-sm">
          <legend className="font-title text-title-md mb-gutter-sm">Après cette formation, sur ce sujet, je me sens…</legend>
          <select name="auto_eval_apres" defaultValue="" className="input">
            <option value="">Ne pas répondre</option>
            <option value="1">1 · Pas du tout à l’aise</option>
            <option value="2">2 · Un peu à l’aise</option>
            <option value="3">3 · Assez à l’aise</option>
            <option value="4">4 · À l’aise</option>
            <option value="5">5 · Très à l’aise</option>
          </select>
        </fieldset>
      )}

      {state.status === 'error' && (
        <div role="alert" className="rounded-md p-gutter-md bg-light-error-container text-light-on-error-container">{state.message}</div>
      )}

      {corrige ? (
        <div role="status" className="panel flex flex-col gap-gutter-sm">
          <strong className="font-title text-title-lg">{state.message}</strong>
          {state.code ? (
            <>
              <p className="font-body text-body-md">Bravo, vous avez terminé ce parcours. Votre attestation de suivi est prête.</p>
              <Link href={`/academy/attestation/${state.code}`} className="btn-secondary self-start">Voir mon attestation</Link>
            </>
          ) : inscrit ? (
            <p className="font-body text-body-md">
              Pour obtenir l’attestation, terminez toutes les leçons et obtenez au moins la moitié des bonnes réponses.{' '}
              <button type="button" onClick={() => location.reload()} className="text-light-primary underline">Réessayer</button>
            </p>
          ) : (
            <p className="font-body text-body-md">Inscrivez-vous à la formation pour enregistrer votre résultat et obtenir une attestation.</p>
          )}
        </div>
      ) : (
        <Submit />
      )}
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary self-start">
      {pending ? 'Correction…' : 'Valider mes réponses'}
    </button>
  );
}
