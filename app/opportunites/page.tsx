import Link from 'next/link';
import type { Metadata } from 'next';
import { Badge, Bridge, Chips, Empty, Main } from '@/components/ui';
import { OPP_PUBLICS, OPP_PUBLIC_COURT, OPP_TYPES } from '@/lib/constants';
import { countActiveOpportunities, listOpportunities } from '@/lib/data/catalog';
import { dateFr, joursRestants } from '@/lib/format';

export const metadata: Metadata = { title: 'Opportunités' };
export const dynamic = 'force-dynamic';

type Search = Promise<{ type?: string; public?: string }>;

export default async function OpportunitesPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const type = sp.type && sp.type in OPP_TYPES ? sp.type : undefined;
  const pub = sp.public && sp.public in OPP_PUBLICS && sp.public !== 'tous' ? sp.public : undefined;
  const [items, counts] = await Promise.all([listOpportunities({ type, public: pub }), countActiveOpportunities()]);

  const href = (t?: string) => {
    const p = new URLSearchParams();
    if (t) p.set('type', t);
    if (pub) p.set('public', pub);
    const s = p.toString();
    return s ? `/opportunites?${s}` : '/opportunites';
  };

  return (
    <Main>
      <section className="flex flex-col gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="eyebrow">Pilier 4 · Annonces vérifiées &amp; datées</span>
            <h1 className="font-display text-display-md-mobile md:text-display-md">Opportunités</h1>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Stages, emplois locaux, événements et appels à projets vérifiés à Tivaouane. Les annonces échues sont automatiquement retirées.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">{counts.total} annonce{counts.total > 1 ? 's' : ''} active{counts.total > 1 ? 's' : ''}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <Chips
            items={[
              { href: href(), label: `Toutes (${counts.total})`, active: !type },
              ...Object.entries(OPP_TYPES).map(([k, t]) => ({ href: href(k), label: `${t.pluriel} (${counts.byType[k] ?? 0})`, active: type === k })),
            ]}
          />
          <form method="get" action="/opportunites" className="flex items-center gap-gutter-sm">
            {type && <input type="hidden" name="type" value={type} />}
            <label htmlFor="public-select" className="font-label text-label-md text-light-on-surface-variant">Public :</label>
            <select id="public-select" name="public" defaultValue={pub ?? 'tous'} className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md py-gutter-xs pl-gutter-md pr-gutter-xl">
              {Object.entries(OPP_PUBLICS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
            <button type="submit" className="btn-outline py-gutter-xs">Filtrer</button>
          </form>
        </div>
      </section>

      {items.length === 0 ? (
        <Empty>Aucune annonce active pour ce filtre. Revenez bientôt : les annonces sont mises à jour chaque jour.</Empty>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {items.map((o) => {
            const date = o.date_limite ?? o.date_evenement;
            const jours = date ? joursRestants(date) : null;
            const urgent = jours !== null && jours <= 7;
            return (
              <article key={o.id} className="h-full card flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="eyebrow">
                        {[OPP_TYPES[o.type].label, OPP_PUBLIC_COURT[o.public], o.quartier].filter(Boolean).join(' · ')}
                      </span>
                      <h2 className="font-title text-title-lg">
                        <Link href={`/opportunites/${o.id}`} className="hover:underline">{o.titre}</Link>
                      </h2>
                    </div>
                    {o.date_limite ? (
                      <Badge tone={urgent ? 'warning' : 'success'}>Échéance : {dateFr(o.date_limite, false)}</Badge>
                    ) : o.date_evenement ? (
                      <Badge tone="success">{dateFr(o.date_evenement)}</Badge>
                    ) : null}
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant">{o.description}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Source vérifiée : {o.organisation}{o.conditions ? ` · ${o.conditions}` : ''}
                  </p>
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
                  <Link href={`/signaler?type=opportunity&id=${o.id}`} className="font-label text-label-md text-light-on-surface-variant hover:underline">Signaler une erreur</Link>
                  <Link href={`/opportunites/${o.id}`} className="btn-primary">
                    {o.type === 'appel' ? 'Consulter l’appel' : o.type === 'evenement' ? 'Voir le programme' : 'Voir les contacts'}
                  </Link>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      <Bridge
        eyebrow="Parcours : Je veux préparer mon avenir"
        title="Besoin d’un coup de pouce pour votre CV ou votre entretien ?"
        text="Suivez gratuitement le parcours pilote de 45 min sur Academy avant de contacter un recruteur."
        href="/academy/preparer-entretien-cv"
        cta="Préparer mon dossier"
      />
    </Main>
  );
}
