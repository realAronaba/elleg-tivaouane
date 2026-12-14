import Link from 'next/link';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field, Main } from '@/components/ui';
import { REFLECTION_THEMES } from '@/lib/constants';
import { getQuartiers } from '@/lib/data/quartiers';
import { partagerReflexion } from '../actions';

export const metadata: Metadata = { title: 'Partager une réflexion' };
export const dynamic = 'force-dynamic';

export default async function PartagerPage() {
  const quartiers = await getQuartiers();
  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <Link href="/cap-sur-demain" className="font-label text-label-md text-light-primary hover:underline">← Cap sur Demain</Link>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Partager une réflexion</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Une réflexion ouvre un débat sur l’avenir de Tivaouane ; une proposition décrit une piste concrète. Votre texte sera publié après relecture.
        </p>
      </div>
      <div className="card">
        <ActionForm
          action={partagerReflexion}
          submitLabel="Envoyer ma contribution"
          successChildren={
            <p className="font-body text-body-md">
              Elle sera publiée après relecture par l’équipe de modération. Les habitants pourront ensuite l’enrichir, puis une synthèse sera restituée publiquement.
            </p>
          }
          successLink={{ href: '/cap-sur-demain', label: 'Retour aux réflexions' }}
        >
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="field-label mb-gutter-xs">Type de contribution</legend>
            <div className="flex flex-wrap gap-gutter-md">
              <label className="flex items-center gap-gutter-sm font-body text-body-md">
                <input type="radio" name="type" value="reflexion" required className="text-light-primary" /> Réflexion
              </label>
              <label className="flex items-center gap-gutter-sm font-body text-body-md">
                <input type="radio" name="type" value="proposition" className="text-light-primary" /> Proposition concrète
              </label>
            </div>
          </fieldset>
          <Field label="Thème" htmlFor="theme">
            <select id="theme" name="theme" required defaultValue="" className="input">
              <option value="" disabled>Choisir…</option>
              {Object.entries(REFLECTION_THEMES).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Titre" htmlFor="titre">
            <input id="titre" name="titre" required maxLength={140} className="input" />
          </Field>
          <Field label="Votre texte" htmlFor="contenu" hint="Constat, idée, exemple ailleurs, conditions de réussite…">
            <textarea id="contenu" name="contenu" required rows={7} maxLength={3000} className="input" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Field label="Nom, pseudonyme ou collectif" htmlFor="auteur_nom" hint="Affiché publiquement.">
              <input id="auteur_nom" name="auteur_nom" required maxLength={80} className="input" />
            </Field>
            <Field label="Quartier (facultatif)" htmlFor="quartier_id">
              <select id="quartier_id" name="quartier_id" defaultValue="" className="input">
                <option value="">Ne pas préciser</option>
                {quartiers.map((q) => (
                  <option key={q.id} value={q.id}>{q.nom}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Téléphone ou e-mail (facultatif)" htmlFor="auteur_contact" hint="Jamais publié. Utile si l’équipe souhaite vous associer à la synthèse.">
            <input id="auteur_contact" name="auteur_contact" maxLength={120} className="input" />
          </Field>
          <label className="flex items-start gap-gutter-sm font-body text-body-md">
            <input type="checkbox" name="charte" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
            <span>J’accepte la <Link href="/charte" className="text-light-primary underline" target="_blank">charte de participation</Link>.</span>
          </label>
        </ActionForm>
      </div>
    </Main>
  );
}
