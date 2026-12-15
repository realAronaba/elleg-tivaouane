import Link from 'next/link';
import type { Metadata } from 'next';
import { ServicesTabs } from '@/components/ServicesTabs';
import { Badge, Chips, Empty, Icon, Main } from '@/components/ui';
import { DOMAINES } from '@/lib/constants';
import { getService, searchServices } from '@/lib/data/catalog';
import { dateFr } from '@/lib/format';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Services' };
export const dynamic = 'force-dynamic';

type Search = Promise<{ q?: string; domaine?: string; fiche?: string }>;

export default async function ServicesPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const domaine = sp.domaine && sp.domaine in DOMAINES ? sp.domaine : undefined;
  const services = await searchServices({ q, domaine });
  const requested = entier(sp.fiche);
  const fiche = (requested && services.find((s) => s.id === requested)) || (requested ? await getService(requested) : null) || services[0];

  const link = (params: { domaine?: string; fiche?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (params.domaine ?? domaine) p.set('domaine', (params.domaine ?? domaine)!);
    if (params.fiche) p.set('fiche', String(params.fiche));
    const s = p.toString();
    return s ? `/services?${s}` : '/services';
  };

  return (
    <Main>
      <section className="flex flex-col gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="eyebrow">Pilier 3 · Annuaire fiable sans compte</span>
          <h1 className="font-display text-display-md-mobile md:text-display-md">Services</h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Retrouvez une information pratique ou une démarche à Tivaouane en trois étapes maximum. Aucune transaction officielle n’est simulée ici.
          </p>
        </div>
        <ServicesTabs actif="demarches" />
        <ol className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
          {['Cherchez en langage simple ou par domaine', 'Vérifiez les pièces, horaires et contacts', 'Présentez-vous au guichet compétent'].map((t, i) => (
            <li key={t} className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shrink-0">{i + 1}</span>
              <span className="font-body text-body-sm">{t}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <form role="search" action="/services" className="flex items-center gap-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xs focus-within:border-light-secondary w-full lg:max-w-xl">
            <Icon name="search" className="text-light-on-surface-variant pl-gutter-sm" />
            {domaine && <input type="hidden" name="domaine" value={domaine} />}
            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Rechercher un service ou une démarche"
              placeholder="Décrivez votre besoin : acte de naissance, carte scolaire, santé…"
              className="w-full border-0 bg-transparent text-body-md focus:ring-0"
            />
            <button type="submit" className="btn-primary shrink-0">Chercher</button>
          </form>
          <Chips
            items={[
              { href: q ? `/services?q=${encodeURIComponent(q)}` : '/services', label: 'Tous', active: !domaine },
              ...Object.entries(DOMAINES).map(([k, label]) => ({ href: `/services?${new URLSearchParams({ ...(q ? { q } : {}), domaine: k })}`, label, active: domaine === k })),
            ]}
          />
        </div>
      </section>

      {services.length === 0 ? (
        <Empty>
          Aucune fiche ne correspond{q ? ` à « ${q} »` : ''}. Essayez un autre mot, ou demandez de l’aide à un{' '}
          <Link href="/relais" className="text-light-primary underline">relais de quartier</Link>.
        </Empty>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <p className="font-mono text-mono-sm text-light-on-surface-variant">{services.length} fiche{services.length > 1 ? 's' : ''}{q ? ` pour « ${q} »` : ''}</p>
            {services.map((s) => {
              const active = fiche?.id === s.id;
              return (
                <Link
                  key={s.id}
                  href={link({ fiche: s.id }) + '#fiche'}
                  scroll={false}
                  aria-current={active ? 'true' : undefined}
                  className={`card flex flex-col gap-gutter-xs transition-colors ${active ? 'border-light-primary ring-1 ring-light-primary' : 'hover:border-light-primary'}`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="eyebrow">{DOMAINES[s.domaine as keyof typeof DOMAINES] ?? s.domaine}</span>
                    {active ? <Badge tone="success">Vérifié · {dateFr(s.verifie_le)}</Badge> : <span className="font-mono text-mono-sm text-light-on-surface-variant">Vérifié · {dateFr(s.verifie_le)}</span>}
                  </div>
                  <h2 className="font-title text-title-lg">{s.titre}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{s.resume}</p>
                </Link>
              );
            })}
          </div>

          {fiche && (
            <article id="fiche" className="lg:col-span-7 card p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg scroll-mt-28">
              <header className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
                  <span className="eyebrow">Fiche pratique · {fiche.reference}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">Source : {fiche.source} · Vérifiée le {dateFr(fiche.verifie_le)}</span>
                </div>
                <h2 className="font-headline text-headline-lg">{fiche.titre}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant flex items-center gap-gutter-xs">
                  <Icon name="location_on" className="text-light-primary" /> {fiche.guichet}
                </p>
              </header>
              {fiche.pieces.length > 0 && (
                <div className="flex flex-col gap-gutter-sm">
                  <h3 className="font-title text-title-md">Pièces à préparer</h3>
                  <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
                    {fiche.pieces.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              )}
              {fiche.etapes.length > 0 && (
                <div className="flex flex-col gap-gutter-sm">
                  <h3 className="font-title text-title-md">Étapes sur place</h3>
                  <ol className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                    {fiche.etapes.map((e, i) => (
                      <li key={e} className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-md text-light-primary">Étape {i + 1}</span>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{e}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {(fiche.horaires || fiche.contact) && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {fiche.horaires && (
                    <div><dt className="font-label text-label-md">Horaires</dt><dd className="font-body text-body-sm text-light-on-surface-variant">{fiche.horaires}</dd></div>
                  )}
                  {fiche.contact && (
                    <div><dt className="font-label text-label-md">Contact</dt><dd className="font-body text-body-sm text-light-on-surface-variant">{fiche.contact}</dd></div>
                  )}
                </dl>
              )}
              <footer className="pt-gutter-md border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col">
                  <span className="font-label text-label-md">Référent éditorial : {fiche.referent}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">Une information a changé ? Dites-le nous, nous vérifions sous 7 jours.</span>
                </div>
                <Link href={`/signaler?type=service&id=${fiche.id}`} className="btn-danger shrink-0">
                  <Icon name="flag" /> Information incorrecte
                </Link>
              </footer>
            </article>
          )}
        </section>
      )}
    </Main>
  );
}
