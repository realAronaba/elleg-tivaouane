import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { Field } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { MODALITES, SUJETS } from '@/lib/constants';
import { getFormationById, getLessons, getQuestions } from '@/lib/data/formations';
import { enregistrerFormation } from '../../../actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Formation' };

export default async function AdminFormationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  await requireUser('formations');
  const { id } = await params;
  const f = id === 'nouveau' ? null : await getFormationById(entier(id));
  if (id !== 'nouveau' && !f) notFound();
  const [lessons, questions, { ok }] = await Promise.all([f ? getLessons(f.id) : [], f ? getQuestions(f.id) : [], searchParams]);

  const leconsTxt = lessons.map((l) => `${l.titre}\n${l.contenu}`).join('\n---\n');
  const quizTxt = questions
    .map((q) => [q.question, ...q.choix.map((c, i) => (i === q.bonne_reponse ? `* ${c}` : c)), ...(q.explication ? [`> ${q.explication}`] : [])].join('\n'))
    .join('\n---\n');

  const text = (name: keyof NonNullable<typeof f>, label: string, hint?: string, rows = 2) => (
    <Field label={label} htmlFor={name} hint={hint}>
      <textarea id={name} name={name} rows={rows} required defaultValue={f ? String(f[name] ?? '') : ''} className="input" />
    </Field>
  );

  return (
    <AdminPage title={f ? f.titre : 'Nouvelle formation'} ok={ok} actions={<Link href="/admin/formations" className="btn-ghost">← Catalogue</Link>}>
      <form action={enregistrerFormation} className="flex flex-col gap-gutter-lg max-w-4xl">
        {f && <input type="hidden" name="id" value={f.id} />}
        <section className="card flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Présentation</h2>
          <Field label="Titre" htmlFor="titre"><input id="titre" name="titre" required defaultValue={f?.titre} className="input" /></Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <Field label="Sujet" htmlFor="sujet">
              <select id="sujet" name="sujet" required defaultValue={f?.sujet ?? ''} className="input">
                <option value="" disabled>Choisir…</option>
                {Object.entries(SUJETS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </Field>
            <Field label="Niveau" htmlFor="niveau"><input id="niveau" name="niveau" required defaultValue={f?.niveau ?? 'Débutant'} className="input" /></Field>
            <Field label="Auteur" htmlFor="auteur"><input id="auteur" name="auteur" required defaultValue={f?.auteur} className="input" /></Field>
          </div>
          {text('resume', 'Résumé', 'Une à deux phrases affichées sur la carte du catalogue.')}
          <div className="flex flex-wrap gap-gutter-lg">
            <label className="flex items-center gap-gutter-sm font-body text-body-md">
              <input type="checkbox" name="digital" defaultChecked={f?.digital} className="rounded-sm border-light-outline text-light-primary" /> Formation digitale (Tivaouane Connect)
            </label>
            <label className="flex items-center gap-gutter-sm font-body text-body-md">
              <input type="checkbox" name="publiee" defaultChecked={f?.publiee ?? false} className="rounded-sm border-light-outline text-light-primary" /> Publiée (validée par le responsable pédagogique)
            </label>
          </div>
        </section>

        <section className="card flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Les 9 attributs obligatoires</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {text('public_cible', '1. Public cible')}
            {text('prerequis', '2. Prérequis')}
            {text('objectifs', '3. Objectifs mesurables')}
            <Field label="4. Modalité" htmlFor="modalite">
              <select id="modalite" name="modalite" required defaultValue={f?.modalite ?? 'hybride'} className="input">
                {Object.entries(MODALITES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <Field label="5. Durée (min)" htmlFor="duree_minutes"><input id="duree_minutes" name="duree_minutes" type="number" min={5} required defaultValue={f?.duree_minutes ?? 30} className="input" /></Field>
              <Field label="Places (séances)" htmlFor="places"><input id="places" name="places" type="number" min={0} defaultValue={f?.places ?? ''} className="input" /></Field>
            </div>
            {text('calendrier', '5. Calendrier')}
            {text('lieu', '6. Lieu ou lien d’accès')}
            {text('animateurs', '7. Animateurs')}
            {text('evaluation', '8. Méthode d’évaluation')}
            {text('accompagnement', '9. Accompagnement après l’atelier')}
          </div>
        </section>

        <section className="card flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Microleçons</h2>
          <Field label="Leçons" htmlFor="lecons" hint="Une leçon par bloc, séparés par une ligne « --- ». La première ligne du bloc est le titre, la suite le contenu.">
            <textarea id="lecons" name="lecons" rows={14} required defaultValue={leconsTxt} className="input font-mono text-mono-sm" />
          </Field>
          <Field label="Quiz" htmlFor="quiz" hint="Une question par bloc séparé par « --- » : la question, puis un choix par ligne (la bonne réponse commence par « * »), puis « > explication » (facultatif).">
            <textarea id="quiz" name="quiz" rows={14} defaultValue={quizTxt} className="input font-mono text-mono-sm" />
          </Field>
        </section>

        <button className="btn-primary self-start">Enregistrer la formation</button>
      </form>
    </AdminPage>
  );
}
