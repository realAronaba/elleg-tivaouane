import Link from 'next/link';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field, Main } from '@/components/ui';
import { ANNUAIRE_CATEGORIES, ANNUAIRE_PHOTOS_MAX } from '@/lib/constants';
import { getQuartiers } from '@/lib/data/quartiers';
import { inscrireActivite } from '../actions';

export const metadata: Metadata = { title: 'Inscrire mon activité' };
export const dynamic = 'force-dynamic';

export default async function InscrirePage() {
  const quartiers = await getQuartiers();
  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <Link href="/services/annuaire" className="font-label text-label-md text-light-primary hover:underline">← Retour à l’annuaire</Link>
        <span className="eyebrow">Services · Économie locale</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Inscrire mon activité</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Artisan, commerçant ou prestataire à Tivaouane ? Inscrivez-vous gratuitement, sans compte. Votre fiche est publiée après vérification par l’équipe de modération,
          puis un référent peut passer vous voir ou vous appeler pour lui attribuer le badge « Vérifié ».
        </p>
      </div>

      <div className="card">
        <ActionForm
          action={inscrireActivite}
          submitLabel="Envoyer mon inscription"
          successChildren={
            <p className="font-body text-body-md">
              Votre fiche sera visible dans l’annuaire dès qu’elle aura été validée par la modération (en général sous 72 heures). Gardez cette référence pour toute modification.
            </p>
          }
          successLink={{ href: '/services/annuaire', label: 'Retour à l’annuaire' }}
        >
          <fieldset className="flex flex-col gap-gutter-md">
            <legend className="font-title text-title-md mb-gutter-sm">Votre activité</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Field label="Nom de l’activité ou de l’enseigne" htmlFor="nom">
                <input id="nom" name="nom" required maxLength={100} className="input" />
              </Field>
              <Field label="Métier" htmlFor="metier" hint="Ex. menuisier, couturière, réparateur de téléphones.">
                <input id="metier" name="metier" required maxLength={80} className="input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Field label="Catégorie" htmlFor="categorie">
                <select id="categorie" name="categorie" required className="input" defaultValue="">
                  <option value="" disabled>Choisir…</option>
                  {Object.entries(ANNUAIRE_CATEGORIES).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Quartier" htmlFor="quartier_id">
                <select id="quartier_id" name="quartier_id" required className="input" defaultValue="">
                  <option value="" disabled>Choisir…</option>
                  {quartiers.map((q) => (
                    <option key={q.id} value={q.id}>{q.nom}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Adresse ou repère (facultatif)" htmlFor="adresse" hint="Ex. en face de la grande mosquée, près du marché central.">
              <input id="adresse" name="adresse" maxLength={160} className="input" />
            </Field>
            <Field label="Description" htmlFor="description" hint="Ce que vous proposez, votre savoir-faire, vos spécialités.">
              <textarea id="description" name="description" required rows={4} maxLength={800} className="input" />
            </Field>
            <Field label="Horaires (facultatif)" htmlFor="horaires" hint="Ex. du lundi au samedi, 8h – 19h.">
              <input id="horaires" name="horaires" maxLength={120} className="input" />
            </Field>
            <Field
              label={`Photos (facultatif, ${ANNUAIRE_PHOTOS_MAX} maximum)`}
              htmlFor="photos"
              hint="Votre atelier, votre boutique ou vos réalisations. JPEG, PNG ou WebP, 2 Mo maximum par photo. Évitez les visages sans accord."
            >
              <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="input file:mr-gutter-sm file:rounded-md file:border file:border-light-outline-variant file:bg-light-surface-container-low file:px-gutter-md file:py-gutter-xs file:font-label file:text-light-primary" />
            </Field>
          </fieldset>

          <fieldset className="flex flex-col gap-gutter-md">
            <legend className="font-title text-title-md mb-gutter-sm">Contact affiché sur la fiche</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Field label="Nom du responsable" htmlFor="responsable">
                <input id="responsable" name="responsable" required maxLength={80} className="input" autoComplete="name" />
              </Field>
              <Field label="Téléphone" htmlFor="telephone" hint="Il sera affiché publiquement pour que les clients vous appellent.">
                <input id="telephone" name="telephone" type="tel" required maxLength={20} className="input" autoComplete="tel" placeholder="77 123 45 67" />
              </Field>
            </div>
            <label className="flex items-center gap-gutter-sm font-body text-body-md">
              <input type="checkbox" name="whatsapp" className="rounded-sm border-light-outline text-light-primary" />
              Ce numéro est joignable sur WhatsApp
            </label>
          </fieldset>

          <div className="flex flex-col gap-gutter-sm">
            <label className="flex items-start gap-gutter-sm font-body text-body-md">
              <input type="checkbox" name="consentement" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
              <span>Je suis responsable de cette activité, ou j’ai son accord, et j’accepte que ces informations (dont le téléphone) soient publiées dans l’annuaire.</span>
            </label>
            <label className="flex items-start gap-gutter-sm font-body text-body-md">
              <input type="checkbox" name="charte" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
              <span>
                J’accepte la <Link href="/charte" className="text-light-primary underline" target="_blank">charte de participation</Link>. Je peux demander la modification ou le retrait de la fiche à tout moment.
              </span>
            </label>
          </div>
        </ActionForm>
      </div>
    </Main>
  );
}
