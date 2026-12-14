import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Main, Notice } from '@/components/ui';
import { getEnrollmentByCode } from '@/lib/data/formations';
import { dateFr } from '@/lib/format';
import { PrintButton } from '@/components/PrintButton';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Attestation de suivi', robots: { index: false } };

export default async function AttestationPage({ params }: { params: Promise<{ code: string }> }) {
  const e = await getEnrollmentByCode((await params).code);
  if (!e) notFound();

  if (!e.termine_le) {
    return (
      <Main narrow>
        <Notice tone="warning" title="Parcours pas encore terminé">
          Terminez toutes les leçons de « {e.titre} » puis réussissez le quiz pour obtenir l’attestation.
        </Notice>
        <Link href={`/academy/${e.slug}`} className="btn-primary self-start">Reprendre la formation</Link>
      </Main>
    );
  }

  return (
    <Main narrow>
      <div className="no-print flex justify-between items-center gap-gutter-md">
        <Link href="/academy" className="font-label text-label-md text-light-primary hover:underline">← Academy</Link>
        <PrintButton />
      </div>
      <article className="bg-light-surface-container-lowest border-2 border-light-primary rounded-xl p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-full.jpg" alt="ËLLËG Tivaouane" className="w-32 h-auto" />
        <span className="eyebrow">Attestation de suivi · Academy</span>
        <p className="font-body text-body-lg">Nous attestons que</p>
        <p className="font-display text-display-md-mobile md:text-display-md">{e.nom}</p>
        <p className="font-body text-body-lg max-w-prose">
          a suivi l’intégralité du parcours <strong>« {e.titre} »</strong> ({e.nb_lecons} microleçons, {e.duree_minutes} min) animé par {e.animateurs}, et validé le quiz avec{' '}
          {e.quiz_score} bonne{(e.quiz_score ?? 0) > 1 ? 's' : ''} réponse{(e.quiz_score ?? 0) > 1 ? 's' : ''} sur {e.quiz_total}.
        </p>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg">Compétences visées</span>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">{e.objectifs}</p>
        </div>
        {e.auto_eval_avant && e.auto_eval_apres && (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Auto-évaluation : {e.auto_eval_avant}/5 avant la formation, {e.auto_eval_apres}/5 après.
          </p>
        )}
        <div className="w-full pt-gutter-md border-t border-light-outline-variant flex flex-col sm:flex-row justify-between gap-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
          <span>Délivrée le {dateFr(e.termine_le)}</span>
          <span>Code de vérification : {e.code}</span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">Attestation interne de participation, non certifiante.</p>
      </article>
    </Main>
  );
}
