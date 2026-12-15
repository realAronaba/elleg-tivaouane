import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { Field } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { OPP_PUBLICS, OPP_TYPES } from '@/lib/constants';
import { getOpportunity } from '@/lib/data/catalog';
import { getQuartiers } from '@/lib/data/quartiers';
import { enregistrerOpportunite } from '../../../actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Annonce' };

const iso = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default async function AdminOppPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  await requireUser('contenus');
  const { id } = await params;
  const o = id === 'nouveau' ? null : await getOpportunity(entier(id));
  if (id !== 'nouveau' && !o) notFound();
  const [quartiers, { ok }] = await Promise.all([getQuartiers(), searchParams]);

  return (
    <AdminPage title={o ? o.titre : 'Nouvelle annonce'} ok={ok} actions={<Link href="/admin/opportunites" className="btn-ghost">← Toutes les annonces</Link>}>
      <form action={enregistrerOpportunite} className="card flex flex-col gap-gutter-md max-w-3xl">
        {o && <input type="hidden" name="id" value={o.id} />}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <Field label="Type" htmlFor="type">
            <select id="type" name="type" required defaultValue={o?.type ?? ''} className="input">
              <option value="" disabled>Choisir…</option>
              {Object.entries(OPP_TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Public" htmlFor="public">
            <select id="public" name="public" required defaultValue={o?.public ?? 'tous'} className="input">
              {Object.entries(OPP_PUBLICS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </Field>
          <Field label="Quartier" htmlFor="quartier_id">
            <select id="quartier_id" name="quartier_id" defaultValue={o?.quartier_id ?? ''} className="input">
              <option value="">Tout Tivaouane</option>
              {quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Titre" htmlFor="titre"><input id="titre" name="titre" required defaultValue={o?.titre} className="input" /></Field>
        <Field label="Description" htmlFor="description"><textarea id="description" name="description" required rows={4} defaultValue={o?.description} className="input" /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Field label="Organisation (source vérifiée)" htmlFor="organisation"><input id="organisation" name="organisation" required defaultValue={o?.organisation} className="input" /></Field>
          <Field label="Conditions" htmlFor="conditions"><input id="conditions" name="conditions" defaultValue={o?.conditions ?? ''} className="input" /></Field>
          <Field label="Contact pour candidater" htmlFor="contact"><input id="contact" name="contact" required defaultValue={o?.contact} className="input" /></Field>
          <Field label="Lieu" htmlFor="lieu"><input id="lieu" name="lieu" defaultValue={o?.lieu ?? ''} className="input" /></Field>
          <Field label="Lien vers l’annonce d’origine" htmlFor="lien"><input id="lien" name="lien" type="url" defaultValue={o?.lien ?? ''} className="input" /></Field>
          <Field label="Vérifiée le" htmlFor="verifie_le"><input id="verifie_le" name="verifie_le" type="date" defaultValue={iso(o?.verifie_le) || new Date().toISOString().slice(0, 10)} className="input" /></Field>
          <Field label="Date limite (stage, emploi, appel)" htmlFor="date_limite"><input id="date_limite" name="date_limite" type="date" defaultValue={iso(o?.date_limite)} className="input" /></Field>
          <Field label="Date de l’événement" htmlFor="date_evenement"><input id="date_evenement" name="date_evenement" type="date" defaultValue={iso(o?.date_evenement)} className="input" /></Field>
        </div>
        <label className="flex items-center gap-gutter-sm font-body text-body-md">
          <input type="checkbox" name="publiee" defaultChecked={o?.publiee ?? true} className="rounded-sm border-light-outline text-light-primary" /> Publiée
        </label>
        <button className="btn-primary self-start">Enregistrer</button>
      </form>
    </AdminPage>
  );
}
