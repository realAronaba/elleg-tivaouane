import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Badge, Icon, Main, Notice } from '@/components/ui';
import { OPP_PUBLICS, OPP_TYPES } from '@/lib/constants';
import { getOpportunity } from '@/lib/data/catalog';
import { dateFr, joursRestants } from '@/lib/format';
import { entier } from '@/lib/valeurs';

export const dynamic = 'force-dynamic';
type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const o = await getOpportunity(entier((await params).id));
  return { title: o?.titre ?? 'Annonce' };
}

export default async function OpportunitePage({ params }: { params: Params }) {
  const o = await getOpportunity(entier((await params).id));
  if (!o || !o.publiee) notFound();
  const date = o.date_limite ?? o.date_evenement;
  const jours = date ? joursRestants(date) : null;

  return (
    <Main narrow>
      <Link href="/opportunites" className="font-label text-label-md text-light-primary hover:underline">← Toutes les annonces</Link>
      <div className="flex flex-col gap-gutter-sm">
        <span className="eyebrow">{OPP_TYPES[o.type].label} · {OPP_PUBLICS[o.public as keyof typeof OPP_PUBLICS] ?? o.public}{o.quartier ? ` · ${o.quartier}` : ''}</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">{o.titre}</h1>
        <div className="flex flex-wrap gap-gutter-sm">
          {o.date_limite && <Badge tone={jours !== null && jours <= 7 ? 'warning' : 'success'}>Échéance : {dateFr(o.date_limite)}{jours !== null && jours >= 0 ? ` · J-${jours}` : ''}</Badge>}
          {o.date_evenement && <Badge tone="success">Le {dateFr(o.date_evenement)}</Badge>}
          <Badge tone="neutral">Vérifiée le {dateFr(o.verifie_le)}</Badge>
        </div>
      </div>
      {!o.active && <Notice tone="warning">Cette annonce est échue. Elle n’apparaît plus dans la liste.</Notice>}
      <section className="card flex flex-col gap-gutter-md">
        <p className="font-body text-body-lg whitespace-pre-line">{o.description}</p>
        {o.conditions && (
          <div>
            <h2 className="font-title text-title-md">Conditions</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{o.conditions}</p>
          </div>
        )}
      </section>
      <section className="panel flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg">Comment candidater ou participer</h2>
        <p className="font-body text-body-md flex items-start gap-gutter-sm"><Icon name="apartment" className="text-light-primary" /> {o.organisation}</p>
        <p className="font-body text-body-md flex items-start gap-gutter-sm"><Icon name="call" className="text-light-primary" /> {o.contact}</p>
        {o.lieu && <p className="font-body text-body-md flex items-start gap-gutter-sm"><Icon name="location_on" className="text-light-primary" /> {o.lieu}</p>}
        {o.lien && (
          <a href={o.lien} target="_blank" rel="noopener noreferrer" className="btn-secondary self-start">
            Ouvrir l’annonce d’origine <Icon name="open_in_new" />
          </a>
        )}
        <p className="field-hint">ËLLËG relaie l’annonce vérifiée : la candidature se fait directement auprès de la structure.</p>
      </section>
      <div className="flex flex-wrap gap-gutter-md justify-between">
        <Link href="/academy/preparer-entretien-cv" className="btn-outline">Préparer mon CV avant de candidater</Link>
        <Link href={`/signaler?type=opportunity&id=${o.id}`} className="btn-ghost"><Icon name="flag" /> Signaler une erreur</Link>
      </div>
    </Main>
  );
}
