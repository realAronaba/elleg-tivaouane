import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Main, Notice } from '@/components/ui';
import { getEnrollmentForVisitor, getFormation, getLessons } from '@/lib/data/formations';
import { getVisitorId } from '@/lib/visitor';
import { terminerLecon } from '../../../actions';

export const dynamic = 'force-dynamic';
type Params = Promise<{ slug: string; n: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, n } = await params;
  const f = await getFormation(slug);
  return { title: f ? `Leçon ${n} · ${f.titre}` : 'Leçon' };
}

export default async function LeconPage({ params }: { params: Params }) {
  const { slug, n } = await params;
  const formation = await getFormation(slug);
  if (!formation || !formation.publiee) notFound();
  const lessons = await getLessons(formation.id);
  const ordre = Number(n);
  const lesson = lessons.find((l) => l.ordre === ordre);
  if (!lesson) notFound();
  const enrollment = await getEnrollmentForVisitor(formation.id, await getVisitorId());
  const last = ordre >= lessons.length;

  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-sm">
        <Link href={`/academy/${slug}`} className="font-label text-label-md text-light-primary hover:underline">← {formation.titre}</Link>
        <span className="eyebrow">Leçon {ordre} / {lessons.length} · {lesson.duree_minutes} min</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">{lesson.titre}</h1>
      </div>

      <nav aria-label="Leçons" className="flex gap-gutter-xs">
        {lessons.map((l) => {
          const done = enrollment?.lecons_terminees.includes(l.ordre);
          return (
            <Link
              key={l.id}
              href={`/academy/${slug}/lecon/${l.ordre}`}
              aria-current={l.ordre === ordre ? 'step' : undefined}
              aria-label={`Leçon ${l.ordre}${done ? ' (terminée)' : ''}`}
              className={`flex-1 h-2 rounded-full ${l.ordre === ordre ? 'bg-light-secondary' : done ? 'bg-light-primary' : 'bg-light-surface-container'}`}
            />
          );
        })}
      </nav>

      <article className="card font-body text-body-lg leading-8 whitespace-pre-line">{lesson.contenu}</article>

      {!enrollment && (
        <Notice tone="info">
          Vous lisez sans inscription : votre progression ne sera pas enregistrée.{' '}
          <Link href={`/academy/${slug}`} className="underline">S’inscrire en 2 clics</Link>
        </Notice>
      )}

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        {ordre > 1 ? (
          <Link href={`/academy/${slug}/lecon/${ordre - 1}`} className="btn-ghost">← Leçon précédente</Link>
        ) : (
          <span />
        )}
        <form action={terminerLecon}>
          <input type="hidden" name="formation_id" value={formation.id} />
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="ordre" value={ordre} />
          <input type="hidden" name="total" value={lessons.length} />
          <button type="submit" className="btn-primary">
            {last ? 'Terminer et passer le quiz' : 'J’ai terminé, leçon suivante'}
          </button>
        </form>
      </div>
    </Main>
  );
}
