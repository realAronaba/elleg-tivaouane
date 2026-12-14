import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Main } from '@/components/ui';
import { getEnrollmentForVisitor, getFormation, getQuestions } from '@/lib/data/formations';
import { getVisitorId } from '@/lib/visitor';
import { QuizForm } from './QuizForm';

export const dynamic = 'force-dynamic';
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const f = await getFormation((await params).slug);
  return { title: f ? `Quiz · ${f.titre}` : 'Quiz' };
}

export default async function QuizPage({ params }: { params: Params }) {
  const { slug } = await params;
  const formation = await getFormation(slug);
  if (!formation || !formation.publiee) notFound();
  const [questions, enrollment] = await Promise.all([getQuestions(formation.id), getEnrollmentForVisitor(formation.id, await getVisitorId())]);

  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-sm">
        <Link href={`/academy/${slug}`} className="font-label text-label-md text-light-primary hover:underline">← {formation.titre}</Link>
        <span className="eyebrow">Quiz de validation · {questions.length} questions</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Vérifiez vos acquis</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Il n’y a pas de piège : le quiz vous aide à repérer ce qui est acquis et ce qu’il faut revoir.
        </p>
      </div>
      {/* Les bonnes réponses ne sont jamais envoyées au navigateur avant la correction. */}
      <QuizForm
        formationId={formation.id}
        inscrit={!!enrollment}
        questions={questions.map(({ id, question, choix, explication }) => ({ id, question, choix, explication }))}
      />
    </Main>
  );
}
