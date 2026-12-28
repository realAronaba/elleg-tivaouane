import Link from 'next/link';
import type { Metadata } from 'next';
import { EntetePilier } from '@/components/Pilier';
import { Badge, Bridge, Chips, Empty, Main } from '@/components/ui';
import { SUJETS, SUJET_COURT } from '@/lib/constants';
import { getLessons, getQuestions, getVisitorEnrollments, listFormations, progression } from '@/lib/data/formations';
import { getVisitorId } from '@/lib/visitor';

export const metadata: Metadata = { title: 'Academy' };
export const dynamic = 'force-dynamic';

type Search = Promise<{ sujet?: string; connect?: string }>;

export default async function AcademyPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const sujet = sp.sujet && sp.sujet in SUJETS ? sp.sujet : undefined;
  const connect = sp.connect === '1';
  const visitor = await getVisitorId();
  const [formations, allFormations, enrollments] = await Promise.all([
    listFormations({ sujet, digital: connect }),
    listFormations(),
    getVisitorEnrollments(visitor),
  ]);
  const sujetsPresents = Object.entries(SUJETS).filter(([k]) => allFormations.some((f) => f.sujet === k));
  const bySlug = new Map(enrollments.map((e) => [e.slug, e]));

  // Parcours mis en avant : celui que le visiteur a commencé, sinon le premier du catalogue.
  const enCours = enrollments.find((e) => !e.termine_le) ?? null;
  const vedette = enCours ? allFormations.find((f) => f.id === enCours.formation_id) : allFormations[0];
  const [lessons, questions] = vedette ? await Promise.all([getLessons(vedette.id), getQuestions(vedette.id)]) : [[], []];
  const pct = enCours && vedette ? progression(enCours, vedette.nb_lecons) : 0;
  const prochaine = enCours ? (lessons.find((l) => !enCours.lecons_terminees.includes(l.ordre)) ?? null) : lessons[0];

  return (
    <Main>
      <EntetePilier
        pilier="academy"
        eyebrow="Pilier 2 · Apprentissages courts et utiles"
        title="Academy"
        intro="Des microleçons accessibles même sur connexion modeste, avec quiz et attestation de suivi. Aucun compte n’est nécessaire : votre progression est gardée sur cet appareil et par votre code personnel."
      />
      <Chips
        items={[
          { href: '/academy', label: 'Tous les sujets', active: !sujet && !connect },
          ...sujetsPresents.map(([k, label]) => ({ href: `/academy?sujet=${k}`, label, active: sujet === k })),
          { href: '/academy?connect=1', label: 'Tivaouane Connect', active: connect },
        ]}
      />

      {vedette && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Badge tone={enCours ? 'success' : 'info'}>{enCours ? 'Votre parcours · En cours' : 'Parcours pilote · À découvrir'}</Badge>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {prochaine ? `Leçon ${prochaine.ordre} / ${vedette.nb_lecons} · ${prochaine.duree_minutes} min` : `${vedette.nb_lecons} leçons terminées · quiz`}
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-light-on-surface">{vedette.titre}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              {vedette.resume} Validez ensuite vos acquis avec un quiz de {questions.length} questions.
            </p>
            {enCours && (
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">Progression du parcours</span>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">{pct} %</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full bg-light-primary rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <Link
                href={enCours ? (prochaine ? `/academy/${vedette.slug}/lecon/${prochaine.ordre}` : `/academy/${vedette.slug}/quiz`) : `/academy/${vedette.slug}`}
                className="btn-primary px-gutter-lg"
              >
                {enCours ? (prochaine ? `Reprendre la leçon ${prochaine.ordre}` : 'Passer le quiz') : 'Découvrir la formation'}
              </Link>
              <span className="font-body text-body-sm text-light-on-surface-variant">Attestation de suivi interne (non certifiante)</span>
            </div>
          </div>
          {questions[0] && (
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <h3 className="font-title text-title-md text-light-on-surface">Aperçu du quiz de validation</h3>
              <p className="font-body text-body-md text-light-on-surface">{questions[0].question}</p>
              <div className="flex flex-col gap-gutter-sm">
                {questions[0].choix.slice(0, 2).map((c, i) => (
                  <Link
                    key={c}
                    href={`/academy/${vedette.slug}/quiz`}
                    className="text-left px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md hover:border-light-primary"
                  >
                    {String.fromCharCode(65 + i)}. {c}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {connect ? 'Tivaouane Connect · formations numériques' : 'Catalogue des formations pilotes'}
          </h2>
          {connect && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              Initiation, inclusion numérique et compétences digitales, regroupées depuis le catalogue unique.
            </p>
          )}
        </div>
        {formations.length === 0 ? (
          <Empty>Aucune formation dans cette catégorie pour le moment.</Empty>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {formations.map((f) => {
              const e = bySlug.get(f.slug);
              const p = e ? progression(e, f.nb_lecons) : 0;
              return (
                <article key={f.id} className="h-full card flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex flex-col gap-gutter-xs">
                      <span className="eyebrow">
                        {SUJET_COURT[f.sujet] ?? f.sujet} · {f.niveau} · {f.duree_minutes} min
                      </span>
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        <Link href={`/academy/${f.slug}`} className="hover:underline">{f.titre}</Link>
                      </h3>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant">{f.resume}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Auteur : {f.auteur} · {f.nb_lecons} microleçons
                    </p>
                  </div>
                  <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                    <span className={`font-label text-label-md ${e ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                      {e?.termine_le ? 'Terminé ✓' : e ? `${p} % complété` : 'Sans compte'}
                    </span>
                    <Link href={e && !e.termine_le ? `/academy/${f.slug}/lecon/${Math.min(e.lecons_terminees.length + 1, f.nb_lecons)}` : `/academy/${f.slug}`} className="btn-primary">
                      {e?.termine_le ? 'Revoir' : e ? 'Continuer' : 'Commencer'}
                    </Link>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <Bridge
        eyebrow="Parcours : Je veux préparer mon avenir"
        title="Prêt à passer à l’action après votre formation ?"
        text="Consultez les stages, emplois locaux et appels à projets vérifiés à Tivaouane."
        href="/opportunites"
        cta="Voir les opportunités liées"
        tone="secondary"
      />
    </Main>
  );
}
