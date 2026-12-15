import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { Field } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { DOMAINES } from '@/lib/constants';
import { getService } from '@/lib/data/catalog';
import { enregistrerService } from '../../../actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Fiche service' };

export default async function AdminServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  await requireUser('contenus');
  const { id } = await params;
  const s = id === 'nouveau' ? null : await getService(entier(id));
  if (id !== 'nouveau' && !s) notFound();
  const { ok } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <AdminPage title={s ? `${s.reference} · ${s.titre}` : 'Nouvelle fiche service'} ok={ok} actions={<Link href="/admin/services" className="btn-ghost">← Toutes les fiches</Link>}>
      <form action={enregistrerService} className="card flex flex-col gap-gutter-md max-w-3xl">
        {s && <input type="hidden" name="id" value={s.id} />}
        <Field label="Titre de la démarche" htmlFor="titre"><input id="titre" name="titre" required defaultValue={s?.titre} className="input" /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Field label="Domaine" htmlFor="domaine">
            <select id="domaine" name="domaine" defaultValue={s?.domaine ?? ''} required className="input">
              <option value="" disabled>Choisir…</option>
              {Object.entries(DOMAINES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </Field>
          <Field label="Guichet compétent" htmlFor="guichet"><input id="guichet" name="guichet" required defaultValue={s?.guichet} className="input" /></Field>
        </div>
        <Field label="Résumé (une ligne)" htmlFor="resume"><input id="resume" name="resume" required defaultValue={s?.resume} className="input" /></Field>
        <Field label="Pièces à préparer" htmlFor="pieces" hint="Une pièce par ligne."><textarea id="pieces" name="pieces" rows={4} defaultValue={s?.pieces.join('\n')} className="input" /></Field>
        <Field label="Étapes sur place" htmlFor="etapes" hint="Une étape par ligne, 3 au maximum de préférence."><textarea id="etapes" name="etapes" rows={4} defaultValue={s?.etapes.join('\n')} className="input" /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Field label="Horaires" htmlFor="horaires"><input id="horaires" name="horaires" defaultValue={s?.horaires ?? ''} className="input" /></Field>
          <Field label="Contact" htmlFor="contact"><input id="contact" name="contact" defaultValue={s?.contact ?? ''} className="input" /></Field>
          <Field label="Source de l’information" htmlFor="source"><input id="source" name="source" required defaultValue={s?.source} className="input" /></Field>
          <Field label="Référent éditorial" htmlFor="referent"><input id="referent" name="referent" defaultValue={s?.referent ?? 'Équipe ËLLËG Services'} className="input" /></Field>
          <Field label="Vérifiée le" htmlFor="verifie_le"><input id="verifie_le" name="verifie_le" type="date" defaultValue={s ? new Date(s.verifie_le).toISOString().slice(0, 10) : today} className="input" /></Field>
        </div>
        <label className="flex items-center gap-gutter-sm font-body text-body-md">
          <input type="checkbox" name="publiee" defaultChecked={s?.publiee ?? true} className="rounded-sm border-light-outline text-light-primary" /> Publiée
        </label>
        <button className="btn-primary self-start">Enregistrer</button>
      </form>
    </AdminPage>
  );
}
