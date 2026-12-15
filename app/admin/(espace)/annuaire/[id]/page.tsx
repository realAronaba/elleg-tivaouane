import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdminPage, ModerationBadge } from '@/components/admin';
import { BadgeVerifie } from '@/components/FicheProCard';
import { Field, Notice } from '@/components/ui';
import { can, requireUser } from '@/lib/auth';
import { ANNUAIRE_CATEGORIES, ANNUAIRE_PHOTOS_MAX } from '@/lib/constants';
import { getFichePro } from '@/lib/data/annuaire';
import { getQuartiers } from '@/lib/data/quartiers';
import { dateFr } from '@/lib/format';
import { enregistrerPro, modererPro, supprimerPhotoPro, verifierPro } from '../../../actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Fiche annuaire' };

export default async function AdminFicheProPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const user = await requireUser('annuaire');
  const f = await getFichePro(entier((await params).id));
  if (!f) notFound();
  const { ok } = await searchParams;
  const quartiers = await getQuartiers();
  const peutVerifier = can(user, 'verifier');

  return (
    <AdminPage
      title={`${f.reference} · ${f.nom}`}
      ok={ok}
      actions={
        <div className="flex gap-gutter-sm">
          {f.moderation === 'publiee' && <Link href={`/services/annuaire/${f.id}`} className="btn-outline">Voir la fiche publique</Link>}
          <Link href="/admin/annuaire" className="btn-ghost">← Toutes les fiches</Link>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
        <ModerationBadge etat={f.moderation} />
        <BadgeVerifie fiche={f} />
        <span>Inscrite le {dateFr(f.created_at)}</span>
        {f.moderation_motif && <span>· Motif de masquage : {f.moderation_motif}</span>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
        <section className="card flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg">Modération</h2>
          <p className="field-hint">Vérifiez le respect de la charte : activité réelle et licite, pas de doublon, photos appropriées, consentement du responsable.</p>
          <div className="flex flex-col gap-gutter-sm">
            {f.moderation !== 'publiee' && (
              <form action={modererPro}>
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="decision" value="publiee" />
                <button className="btn-primary">Publier dans l’annuaire</button>
              </form>
            )}
            {f.moderation !== 'masquee' && (
              <form action={modererPro} className="flex flex-col sm:flex-row gap-gutter-sm">
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="decision" value="masquee" />
                <input name="motif" required placeholder="Motif (ex. doublon de PRO-004, activité introuvable…)" aria-label="Motif du masquage" className="input flex-1" />
                <button className="btn-danger">Masquer</button>
              </form>
            )}
          </div>
        </section>

        <section className="card flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg">Badge « Vérifié »</h2>
          {f.verifie ? (
            <p className="font-body text-body-md">
              Vérifiée le {dateFr(f.verifie_le)}{f.verificateur ? ` par ${f.verificateur}` : ''}.{f.verification_note ? ` Contrôle : ${f.verification_note}` : ''}
            </p>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant">Pas encore vérifiée.</p>
          )}
          {peutVerifier ? (
            f.moderation === 'publiee' || f.verifie ? (
              <form action={verifierPro} className="flex flex-col gap-gutter-sm">
                <input type="hidden" name="id" value={f.id} />
                <Field label="Contrôle effectué" htmlFor="verification_note" hint="Ex. visite de l’atelier le 12/12, appel au responsable, registre de commerce vu.">
                  <textarea id="verification_note" name="verification_note" rows={2} className="input" defaultValue={f.verifie ? '' : f.verification_note ?? ''} />
                </Field>
                <div className="flex flex-wrap gap-gutter-sm">
                  <button name="verifie" value="oui" className="btn-primary">{f.verifie ? 'Renouveler la vérification' : 'Attribuer le badge'}</button>
                  {f.verifie && <button name="verifie" value="non" className="btn-outline">Retirer le badge</button>}
                </div>
              </form>
            ) : (
              <Notice tone="info">Publiez d’abord la fiche avant de la vérifier.</Notice>
            )
          ) : (
            <Notice tone="info">Seuls les référents et l’équipe d’animation attribuent le badge.</Notice>
          )}
        </section>
      </div>

      <form action={enregistrerPro} className="card flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg">Informations de la fiche</h2>
        <input type="hidden" name="id" value={f.id} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Field label="Nom de l’activité" htmlFor="nom"><input id="nom" name="nom" required defaultValue={f.nom} className="input" /></Field>
          <Field label="Métier" htmlFor="metier"><input id="metier" name="metier" required defaultValue={f.metier} className="input" /></Field>
          <Field label="Catégorie" htmlFor="categorie">
            <select id="categorie" name="categorie" defaultValue={f.categorie} className="input">
              {Object.entries(ANNUAIRE_CATEGORIES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </Field>
          <Field label="Quartier" htmlFor="quartier_id">
            <select id="quartier_id" name="quartier_id" defaultValue={f.quartier_id ?? ''} className="input">
              <option value="">—</option>
              {quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
            </select>
          </Field>
          <Field label="Responsable" htmlFor="responsable"><input id="responsable" name="responsable" required defaultValue={f.responsable} className="input" /></Field>
          <Field label="Téléphone" htmlFor="telephone"><input id="telephone" name="telephone" required defaultValue={f.telephone} className="input" /></Field>
          <Field label="Adresse ou repère" htmlFor="adresse"><input id="adresse" name="adresse" defaultValue={f.adresse ?? ''} className="input" /></Field>
          <Field label="Horaires" htmlFor="horaires"><input id="horaires" name="horaires" defaultValue={f.horaires ?? ''} className="input" /></Field>
        </div>
        <label className="flex items-center gap-gutter-sm font-body text-body-md">
          <input type="checkbox" name="whatsapp" defaultChecked={f.whatsapp} className="rounded-sm border-light-outline text-light-primary" /> Joignable sur WhatsApp
        </label>
        <Field label="Description" htmlFor="description"><textarea id="description" name="description" rows={4} required defaultValue={f.description} className="input" /></Field>
        {f.photos.length < ANNUAIRE_PHOTOS_MAX && (
          <Field label={`Ajouter des photos (${ANNUAIRE_PHOTOS_MAX - f.photos.length} au maximum)`} htmlFor="photos" hint="JPEG, PNG ou WebP, 2 Mo maximum.">
            <input id="photos" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" />
          </Field>
        )}
        <button className="btn-secondary self-start">Enregistrer</button>
      </form>

      {f.photos.length > 0 && (
        <section className="card flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg">Photos</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-md">
            {f.photos.map((p, i) => (
              <figure key={p} className="flex flex-col gap-gutter-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/services/annuaire/photo/${p}`} alt={`Photo ${i + 1}`} className="w-full aspect-square object-cover rounded-md border border-light-outline-variant" />
                <form action={supprimerPhotoPro}>
                  <input type="hidden" name="id" value={f.id} />
                  <input type="hidden" name="photo" value={p} />
                  <button className="btn-ghost text-light-error">Supprimer</button>
                </form>
              </figure>
            ))}
          </div>
        </section>
      )}
    </AdminPage>
  );
}
