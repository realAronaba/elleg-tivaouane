import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field } from '@/components/ui';
import { currentUser } from '@/lib/auth';
import { seConnecter } from '../actions';

export const metadata: Metadata = { title: 'Espace équipe', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function ConnexionPage() {
  if (await currentUser()) redirect('/admin');
  return (
    <main className="flex-1 flex items-center justify-center p-gutter-lg">
      <div className="w-full max-w-md card p-gutter-xl flex flex-col gap-gutter-lg">
        <Link href="/" className="flex items-center gap-gutter-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={40} height={40} className="w-10 h-10 rounded-md" />
          <span className="font-headline text-title-md">ËLLËG · Espace équipe</span>
        </Link>
        <p className="font-body text-body-md text-light-on-surface-variant">Réservé à l’équipe d’animation, aux modérateurs et aux référents.</p>
        <ActionForm action={seConnecter} submitLabel="Se connecter" pendingLabel="Connexion…" submitClassName="btn-primary w-full">
          <Field label="E-mail" htmlFor="email">
            <input id="email" name="email" type="email" required autoComplete="username" className="input" />
          </Field>
          <Field label="Mot de passe" htmlFor="password">
            <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
          </Field>
        </ActionForm>
      </div>
    </main>
  );
}
