import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Empty, Field, Icon, Main, Notice } from '@/components/ui';
import { getVisitorEnrollments, progression } from '@/lib/data/formations';
import { getVisitorId } from '@/lib/visitor';
import { one } from '@/lib/db';

export const metadata: Metadata = { title: 'Mon suivi', robots: { index: false } };
export const dynamic = 'force-dynamic';

// Suivi sans compte : un code d'idée (CIT-…) ou de formation (ACA-…) suffit.
export default async function MonSuiviPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const code = (await searchParams).code?.trim().toUpperCase();
  let introuvable = false;
  if (code) {
    if (/^CIT-\d+$/.test(code) && (await one('SELECT 1 FROM ideas WHERE reference = $1', [code]))) redirect(`/citoyen/${code}`);
    if (/^ACA-[A-Z0-9]+$/.test(code)) {
      const e = await one<{ slug: string; termine_le: Date | null }>(
        'SELECT f.slug, e.termine_le FROM enrollments e JOIN formations f ON f.id = e.formation_id WHERE e.code = $1',
        [code],
      );
      if (e) redirect(e.termine_le ? `/academy/attestation/${code}` : `/academy/${e.slug}`);
    }
    introuvable = true;
  }
  const enrollments = await getVisitorEnrollments(await getVisitorId());

  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <span className="eyebrow">Sans compte</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Mon suivi</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          ËLLËG fonctionne sans compte. Retrouvez une idée déposée avec sa référence (ex. CIT-012) ou une formation avec votre code personnel (ex. ACA-7K3P9Q).
        </p>
      </div>
      <form action="/mon-suivi" className="card flex flex-col sm:flex-row sm:items-end gap-gutter-md">
        <div className="flex-1">
          <Field label="Référence ou code" htmlFor="code">
            <input id="code" name="code" defaultValue={code} required className="input font-mono uppercase" autoCapitalize="characters" />
          </Field>
        </div>
        <button type="submit" className="btn-primary">Retrouver</button>
      </form>
      {introuvable && <Notice tone="error">Aucun suivi ne correspond au code « {code} ». Vérifiez les caractères et réessayez.</Notice>}

      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md">Mes formations sur cet appareil</h2>
        {enrollments.length === 0 ? (
          <Empty>
            Aucune formation commencée sur cet appareil. <Link href="/academy" className="text-light-primary underline">Voir le catalogue</Link>
          </Empty>
        ) : (
          enrollments.map((e) => (
            <article key={e.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">{e.code}</span>
                <h3 className="font-title text-title-lg">{e.titre}</h3>
                <span className="font-label text-label-md text-light-primary">{e.termine_le ? 'Terminé' : `${progression(e, e.nb_lecons)} % complété`}</span>
              </div>
              <Link href={e.termine_le ? `/academy/attestation/${e.code}` : `/academy/${e.slug}`} className={e.termine_le ? 'btn-secondary' : 'btn-primary'}>
                {e.termine_le ? <><Icon name="workspace_premium" /> Attestation</> : 'Continuer'}
              </Link>
            </article>
          ))
        )}
      </section>
    </Main>
  );
}
