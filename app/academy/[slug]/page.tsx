import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field, Icon, Main, Notice } from '@/components/ui';
import { MODALITES, SUJET_COURT } from '@/lib/constants';
import { getEnrollmentForVisitor, getFormation, getLessons, progression } from '@/lib/data/formations';
import { getQuartiers } from '@/lib/data/quartiers';
import { getVisitorId } from '@/lib/visitor';
import { inscrire } from '../actions';

export const dynamic = 'force-dynamic';
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const f = await getFormation((await params).slug);
  return { title: f?.titre ?? 'Formation' };
}

export default async function FormationPage({ params }: { params: Params }) {
  const formation = await getFormation((await params).slug);
  if (!formation || !formation.publiee) notFound();
  const [lessons, quartiers, enrollment] = await Promise.all([
    getLessons(formation.id),
    getQuartiers(),
    getEnrollmentForVisitor(formation.id, await getVisitorId()),
  ]);
  const pct = progression(enrollment, lessons.length);

  // Les 9 attributs obligatoires d'une fiche formation (section 08 du cahier des charges).
  const attributs: [string, string, string][] = [
    ['groups', 'Public cible', formation.public_cible],
    ['checklist', 'Prérequis', formation.prerequis],
    ['flag', 'Objectifs', formation.objectifs],
    ['devices', 'Modalité', MODALITES[formation.modalite]],
    ['schedule', 'Durée et calendrier', `${formation.duree_minutes} min · ${formation.calendrier}`],
    ['location_on', 'Lieu ou accès', formation.lieu],
    ['person', 'Animateurs', formation.animateurs],
    ['quiz', 'Évaluation', formation.evaluation],
    ['support_agent', 'Après l’atelier', formation.accompagnement],
  ];

  return (
    <Main>
      <div className="flex flex-col gap-gutter-sm">
        <Link href="/academy" className="font-label text-label-md text-light-primary hover:underline">← Catalogue</Link>
        <span className="eyebrow">
          {SUJET_COURT[formation.sujet] ?? formation.sujet} · {formation.niveau} · {formation.duree_minutes} min{formation.digital ? ' · Tivaouane Connect' : ''}
        </span>
        <h1 className="font-display text-display-md-mobile md:text-display-md max-w-3xl">{formation.titre}</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl">{formation.resume}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="card">
            <h2 className="font-title text-title-lg mb-gutter-md">La fiche en bref</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {attributs.map(([icon, label, value]) => (
                <div key={label} className="flex items-start gap-gutter-sm">
                  <Icon name={icon} className="text-light-primary mt-0.5" />
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface">{label}</dt>
                    <dd className="font-body text-body-sm text-light-on-surface-variant">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section className="card">
            <h2 className="font-title text-title-lg mb-gutter-md">{lessons.length} microleçons</h2>
            <ol className="flex flex-col divide-y divide-light-outline-variant">
              {lessons.map((l) => {
                const done = enrollment?.lecons_terminees.includes(l.ordre);
                return (
                  <li key={l.id} className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                    <span className="flex items-center gap-gutter-sm">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-label text-label-md shrink-0 ${done ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container text-light-on-surface'}`}>
                        {done ? '✓' : l.ordre}
                      </span>
                      <Link href={`/academy/${formation.slug}/lecon/${l.ordre}`} className="font-body text-body-md hover:underline">{l.titre}</Link>
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">{l.duree_minutes} min</span>
                  </li>
                );
              })}
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="flex items-center gap-gutter-sm">
                  <Icon name="quiz" className="text-light-secondary" />
                  <Link href={`/academy/${formation.slug}/quiz`} className="font-body text-body-md hover:underline">Quiz de validation</Link>
                </span>
              </li>
            </ol>
          </section>
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-gutter-md lg:sticky lg:top-28">
          {enrollment ? (
            <div className="panel flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg">Vous êtes inscrit·e</h2>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-light-primary rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {pct} % terminé. Votre code personnel : <strong className="font-mono">{enrollment.code}</strong>. Il permet de retrouver votre progression sur un autre appareil dans « Mon suivi ».
              </p>
              {enrollment.termine_le ? (
                <Link href={`/academy/attestation/${enrollment.code}`} className="btn-secondary">
                  <Icon name="workspace_premium" />
                  Voir mon attestation
                </Link>
              ) : (
                <Link
                  href={pct === 100 ? `/academy/${formation.slug}/quiz` : `/academy/${formation.slug}/lecon/${(lessons.find((l) => !enrollment.lecons_terminees.includes(l.ordre)) ?? lessons[0]).ordre}`}
                  className="btn-primary"
                >
                  {pct === 100 ? 'Passer le quiz' : pct === 0 ? 'Commencer la leçon 1' : 'Continuer'}
                </Link>
              )}
            </div>
          ) : (
            <div className="panel flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg">S’inscrire en 2 clics</h2>
                <p className="field-hint">Pas de compte : un code personnel vous sera donné pour suivre votre progression.</p>
              </div>
              {formation.places && formation.modalite !== 'distanciel' && (
                <Notice tone="info">{Math.max(formation.places - formation.nb_inscrits, 0)} places restantes pour les séances accompagnées.</Notice>
              )}
              <ActionForm action={inscrire} submitLabel="Commencer la leçon 1" submitClassName="btn-primary w-full">
                <input type="hidden" name="formation_id" value={formation.id} />
                <Field label="Votre nom ou pseudonyme" htmlFor="nom">
                  <input id="nom" name="nom" required maxLength={80} className="input" autoComplete="name" />
                </Field>
                <Field label="Aujourd’hui, sur ce sujet, je me sens…" htmlFor="auto_eval_avant" hint="Auto-évaluation avant la formation, comparée à celle de la fin.">
                  <select id="auto_eval_avant" name="auto_eval_avant" required defaultValue="" className="input">
                    <option value="" disabled>Choisir…</option>
                    <option value="1">1 · Pas du tout à l’aise</option>
                    <option value="2">2 · Un peu à l’aise</option>
                    <option value="3">3 · Assez à l’aise</option>
                    <option value="4">4 · À l’aise</option>
                    <option value="5">5 · Très à l’aise</option>
                  </select>
                </Field>
                <details className="flex flex-col gap-gutter-sm">
                  <summary className="font-label text-label-md text-light-primary cursor-pointer">Être recontacté pour les séances (facultatif)</summary>
                  <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                    <Field label="Téléphone ou e-mail" htmlFor="contact">
                      <input id="contact" name="contact" maxLength={120} className="input" autoComplete="tel" />
                    </Field>
                    <Field label="Quartier" htmlFor="quartier_id">
                      <select id="quartier_id" name="quartier_id" defaultValue="" className="input">
                        <option value="">Ne pas préciser</option>
                        {quartiers.map((q) => (
                          <option key={q.id} value={q.id}>{q.nom}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </details>
                <label className="flex items-start gap-gutter-sm font-body text-body-sm">
                  <input type="checkbox" name="consentement" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
                  <span>J’accepte que ces informations servent au suivi de ma formation (voir <Link href="/donnees" className="text-light-primary underline">données &amp; CDP</Link>).</span>
                </label>
              </ActionForm>
              <Link href={`/academy/${formation.slug}/lecon/1`} className="font-label text-label-md text-light-primary hover:underline text-center">
                Lire les leçons sans m’inscrire
              </Link>
            </div>
          )}
          <Link href={`/signaler?type=formation&id=${formation.id}`} className="font-label text-label-md text-light-on-surface-variant hover:underline">
            Signaler une erreur sur cette fiche
          </Link>
        </aside>
      </div>
    </Main>
  );
}
