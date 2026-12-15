import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { ReflectionStatusBadge } from '@/components/status';
import { Field, Icon, Main, Notice } from '@/components/ui';
import { REFLECTION_THEME_COURT } from '@/lib/constants';
import { getReflection } from '@/lib/data/catalog';
import { getPublicComments } from '@/lib/data/ideas';
import { dateFr, pluriel } from '@/lib/format';
import { commenter } from '@/app/actions/comments';
import { entier } from '@/lib/valeurs';

export const dynamic = 'force-dynamic';
type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await getReflection(entier((await params).id));
  return { title: r && r.moderation === 'publiee' ? r.titre : 'Cap sur Demain' };
}

export default async function ReflectionPage({ params }: { params: Params }) {
  const r = await getReflection(entier((await params).id));
  if (!r || r.moderation !== 'publiee') notFound();
  const contributions = await getPublicComments('reflection', r.id);

  return (
    <Main>
      <div className="flex flex-col gap-gutter-sm max-w-3xl">
        <Link href="/cap-sur-demain" className="font-label text-label-md text-light-primary hover:underline">← Cap sur Demain</Link>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="eyebrow">{REFLECTION_THEME_COURT[r.theme]} · {r.type === 'proposition' ? 'Proposition' : 'Réflexion'}</span>
          <ReflectionStatusBadge statut={r.statut} />
        </div>
        <h1 className="font-display text-display-md-mobile md:text-display-md">{r.titre}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Proposé par {r.auteur_nom}{r.quartier ? ` (${r.quartier})` : ''} le {dateFr(r.created_at)}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <article className="card font-body text-body-lg whitespace-pre-line">{r.contenu}</article>

          {r.synthese && (
            <section id="synthese" className="bg-success-container text-on-success-container rounded-lg p-gutter-lg flex flex-col gap-gutter-xs scroll-mt-28">
              <h2 className="font-title text-title-lg flex items-center gap-gutter-xs"><Icon name="summarize" /> Synthèse restituée</h2>
              <p className="font-body text-body-md whitespace-pre-line">{r.synthese}</p>
            </section>
          )}

          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md">{pluriel(contributions.length, 'contribution', 'contributions')}</h2>
            {contributions.map((c) => (
              <article key={c.id} className="card p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md">{c.auteur_nom} · <span className="font-mono text-mono-sm text-light-on-surface-variant">{dateFr(c.created_at)}</span></span>
                <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{c.contenu}</p>
              </article>
            ))}
          </section>
        </div>

        <aside id="contribuer" className="lg:col-span-5 flex flex-col gap-gutter-md lg:sticky lg:top-28 scroll-mt-28">
          {r.statut === 'en_debat' ? (
            <div className="panel">
              <h2 className="font-title text-title-lg mb-gutter-xs">Enrichir la proposition</h2>
              <p className="field-hint mb-gutter-md">Apportez un argument, un exemple, une condition de réussite ou une objection constructive.</p>
              <ActionForm action={commenter} submitLabel="Envoyer ma contribution" submitClassName="btn-primary self-start">
                <input type="hidden" name="cible_type" value="reflection" />
                <input type="hidden" name="cible_id" value={r.id} />
                <Field label="Votre nom ou pseudonyme" htmlFor="auteur_nom">
                  <input id="auteur_nom" name="auteur_nom" required maxLength={80} className="input" />
                </Field>
                <Field label="Votre contribution" htmlFor="contenu">
                  <textarea id="contenu" name="contenu" required rows={5} maxLength={1200} className="input" />
                </Field>
                <label className="flex items-start gap-gutter-sm font-body text-body-sm">
                  <input type="checkbox" name="charte" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
                  <span>Je respecte la <Link href="/charte" className="text-light-primary underline">charte de participation</Link>.</span>
                </label>
              </ActionForm>
            </div>
          ) : (
            <Notice tone="info" title="Débat clos">Les contributions sont fermées : la synthèse a été préparée à partir des échanges.</Notice>
          )}
          <p className="field-hint">Contributions consultatives : elles ne valent pas décision officielle.</p>
          <Link href={`/signaler?type=reflection&id=${r.id}`} className="btn-ghost self-start"><Icon name="flag" /> Signaler</Link>
        </aside>
      </div>
    </Main>
  );
}
