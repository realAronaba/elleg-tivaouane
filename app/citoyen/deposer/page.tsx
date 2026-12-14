import Link from 'next/link';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field, Main } from '@/components/ui';
import { IDEA_THEMES } from '@/lib/constants';
import { getQuartiers } from '@/lib/data/quartiers';
import { deposerIdee } from '../actions';

export const metadata: Metadata = { title: 'Déposer une idée' };
export const dynamic = 'force-dynamic';

export default async function DeposerPage() {
  const quartiers = await getQuartiers();
  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <Link href="/citoyen" className="font-label text-label-md text-light-primary hover:underline">← Retour aux idées</Link>
        <span className="eyebrow">Citoyen · Étape 1 sur 4</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Déposer une idée</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Décrivez un besoin concret de votre quartier et, si vous en avez une, la solution que vous imaginez. Pas besoin de compte : comptez environ 3 minutes.
        </p>
      </div>

      <div className="card">
        <ActionForm
          action={deposerIdee}
          submitLabel="Envoyer mon idée"
          successChildren={
            <p className="font-body text-body-md">
              Elle sera publiée après une vérification de l’équipe de modération (respect de la charte et absence de doublon). Notez sa référence pour suivre son statut.
            </p>
          }
          successLink={{ href: '/citoyen/{reference}', label: 'Suivre l’idée {reference}' }}
        >
          <Field label="Titre de votre idée" htmlFor="titre" hint="En une phrase, par exemple : « Bancs à l’ombre devant le poste de santé ».">
            <input id="titre" name="titre" required maxLength={120} className="input" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Field label="Quartier concerné" htmlFor="quartier_id">
              <select id="quartier_id" name="quartier_id" required className="input" defaultValue="">
                <option value="" disabled>Choisir…</option>
                {quartiers.map((q) => (
                  <option key={q.id} value={q.id}>{q.nom}</option>
                ))}
              </select>
            </Field>
            <Field label="Thème" htmlFor="theme">
              <select id="theme" name="theme" required className="input" defaultValue="">
                <option value="" disabled>Choisir…</option>
                {IDEA_THEMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Quel est le problème ou le besoin ?" htmlFor="probleme" hint="Qui est concerné, où, et depuis quand ?">
            <textarea id="probleme" name="probleme" required rows={4} maxLength={1500} className="input" />
          </Field>
          <Field label="Quelle solution imaginez-vous ? (facultatif)" htmlFor="solution">
            <textarea id="solution" name="solution" rows={3} maxLength={1500} className="input" />
          </Field>
          <Field label="De quoi aurait-on besoin ? (facultatif)" htmlFor="besoins" hint="Matériel, bénévoles, compétences, autorisations…">
            <textarea id="besoins" name="besoins" rows={2} maxLength={800} className="input" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Field label="Votre nom ou pseudonyme" htmlFor="auteur_nom" hint="Affiché publiquement avec l’idée.">
              <input id="auteur_nom" name="auteur_nom" required maxLength={80} className="input" autoComplete="name" />
            </Field>
            <Field label="Téléphone ou e-mail (facultatif)" htmlFor="auteur_contact" hint="Jamais publié. Seulement pour vous recontacter.">
              <input id="auteur_contact" name="auteur_contact" maxLength={120} className="input" autoComplete="tel" />
            </Field>
          </div>
          <label className="flex items-start gap-gutter-sm font-body text-body-md">
            <input type="checkbox" name="charte" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
            <span>
              J’accepte la <Link href="/charte" className="text-light-primary underline" target="_blank">charte de participation</Link> et je comprends qu’un dépôt ne vaut pas engagement municipal.
            </span>
          </label>
        </ActionForm>
      </div>
    </Main>
  );
}
