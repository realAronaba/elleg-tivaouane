import Link from 'next/link';
import type { Metadata } from 'next';
import { Bridge, Chips, Empty, Icon, Main } from '@/components/ui';
import { ReflectionStatusBadge } from '@/components/status';
import { REFLECTION_THEMES, REFLECTION_THEME_COURT } from '@/lib/constants';
import { listReflections } from '@/lib/data/catalog';
import { dateFr, pluriel } from '@/lib/format';

export const metadata: Metadata = { title: 'Cap sur Demain' };
export const dynamic = 'force-dynamic';

export default async function CapSurDemainPage({ searchParams }: { searchParams: Promise<{ theme?: string }> }) {
  const sp = await searchParams;
  const theme = sp.theme && sp.theme in REFLECTION_THEMES ? sp.theme : undefined;
  const [items, all] = await Promise.all([listReflections({ theme }), theme ? listReflections({}) : null]);
  const total = (all ?? items).length;

  return (
    <Main>
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <span className="eyebrow">Réflexions &amp; propositions citoyennes</span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-balance">Cap sur Demain : construire le Tivaouane de demain</h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Un espace ouvert pour partager vos réflexions de fond, débattre des priorités du territoire et formuler des propositions concrètes pour l’avenir de Tivaouane.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Link href="/cap-sur-demain/partager" className="btn-secondary px-gutter-lg">
              <Icon name="edit_note" className="text-title-md" />
              Partager une réflexion
            </Link>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">Consultatif · Restitution publique</span>
          </div>
        </div>
        <div className="lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://lh3.googleusercontent.com/aida/ALJJyrBHeV9MWxn2rTRXnJnrf4rhSxpknygphcnTrZIGYADBMwzaGOjhDC13_qZ1AZZeO8N7Gf-nC8t49rAb2uL96f5CP5nSwxKJBIaoJP3xFYafCHoZbL4XXDqZJpjsvE3JOHHVx-bfk9rd71Fw3FEJixg3CDk_1WVSbcgvgsJPO1_nAm80wRmu_Y3gLYy3O_g-WhOkcwyJk6kjZkM2_BFYWKdOAfPsSpGVfuq-30wW41Q8MDvVfLlp-RpLdA"
            alt="Illustration d’un Tivaouane durable et accueillant"
            loading="lazy"
            className="w-full h-64 object-cover rounded-lg border border-light-outline-variant bg-light-surface-container"
          />
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Thèmes de réflexion</h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">{pluriel(total, 'proposition publiée', 'propositions publiées')}</span>
        </div>
        <Chips
          items={[
            { href: '/cap-sur-demain', label: 'Tous les thèmes', active: !theme },
            ...Object.entries(REFLECTION_THEMES).map(([k, label]) => ({ href: `/cap-sur-demain?theme=${k}`, label, active: theme === k })),
          ]}
        />
      </section>

      {items.length === 0 ? (
        <Empty>
          Aucune contribution sur ce thème pour l’instant. <Link href="/cap-sur-demain/partager" className="text-light-primary underline">Lancez la réflexion.</Link>
        </Empty>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {items.map((r) => (
            <article key={r.id} className="h-full card flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="eyebrow">{REFLECTION_THEME_COURT[r.theme]} · {r.type === 'proposition' ? 'Proposition' : 'Réflexion'}</span>
                    <h3 className="font-title text-title-lg">
                      <Link href={`/cap-sur-demain/${r.id}`} className="hover:underline">{r.titre}</Link>
                    </h3>
                  </div>
                  <ReflectionStatusBadge statut={r.statut} />
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant line-clamp-4">{r.contenu}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Proposé par {r.auteur_nom}{r.quartier ? ` (${r.quartier})` : ''} · {pluriel(r.nb_contributions, 'contribution associée', 'contributions associées')}
                </p>
              </div>
              <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">{dateFr(r.created_at)}</span>
                {r.statut === 'en_debat' ? (
                  <Link href={`/cap-sur-demain/${r.id}#contribuer`} className="btn-primary">Enrichir la proposition</Link>
                ) : (
                  <Link href={`/cap-sur-demain/${r.id}#synthese`} className="btn-outline">Lire la synthèse</Link>
                )}
              </footer>
            </article>
          ))}
        </section>
      )}

      <Bridge
        eyebrow="Limites de représentativité & passage à l’action"
        title="Transformer une réflexion en initiative de terrain"
        text="Ces contributions sont consultatives et ne valent pas décision officielle. Les propositions matures peuvent être déposées sur Citoyen pour un suivi transparent."
        href="/citoyen/deposer"
        cta="Déposer sur Citoyen"
      />
    </Main>
  );
}
