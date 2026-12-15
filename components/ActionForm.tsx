'use client';

import { useActionState, useId } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/forms';

// Doit correspondre à HONEYPOT dans lib/securite.ts (non importé ici : ce module est réservé au serveur).
const HONEYPOT = 'site_web';

// Formulaire progressif : fonctionne sans JavaScript (action serveur), et affiche les erreurs sur place quand le JS est chargé.
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = 'Envoi…',
  className = 'flex flex-col gap-gutter-md',
  submitClassName = 'btn-secondary self-start',
  successChildren,
  successLink,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  submitClassName?: string;
  successChildren?: React.ReactNode;
  /** Lien affiché après succès ; « {cle} » est remplacé par state.data.cle (ex. "/citoyen/{reference}"). */
  successLink?: { href: string; label: string };
}) {
  const [state, formAction] = useActionState(action, { status: 'idle' } as FormState);
  const id = useId();

  if (state.status === 'success' && successChildren !== undefined) {
    return (
      <div role="status" className="rounded-md p-gutter-md flex flex-col gap-gutter-xs bg-success-container text-on-success-container">
        <strong className="font-label text-label-lg">{state.message}</strong>
        {successChildren}
        {successLink && (
          <a className="font-label text-label-lg underline" href={fill(successLink.href, state.data)}>
            {fill(successLink.label, state.data)}
          </a>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className={className} noValidate>
      {state.status === 'error' && (
        <div role="alert" className="rounded-md p-gutter-md bg-light-error-container text-light-on-error-container font-body text-body-md">
          {state.message}
          {state.fieldErrors && (
            <ul className="list-disc pl-gutter-lg mt-gutter-xs">
              {Object.values(state.fieldErrors).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {state.status === 'success' && (
        <div role="status" className="rounded-md p-gutter-md bg-success-container text-on-success-container font-body text-body-md">
          {state.message}
        </div>
      )}
      {/* Champ piège anti-robots : invisible et ignoré par les lecteurs d'écran ; un humain le laisse vide. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${HONEYPOT}-${id}`}>Ne pas remplir ce champ</label>
        <input id={`${HONEYPOT}-${id}`} type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {children}
      <Submit label={submitLabel} pendingLabel={pendingLabel} className={submitClassName} />
    </form>
  );
}

function Submit({ label, pendingLabel, className }: { label: string; pendingLabel: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}

function fill(template: string, data?: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => data?.[k] ?? '');
}
