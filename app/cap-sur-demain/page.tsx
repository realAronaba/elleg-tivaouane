import Link from 'next/link';
import type { Metadata } from 'next';
import { EntetePilier, PILIERS } from '@/components/Pilier';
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
      <EntetePilier
        pilier="cap"
        eyebrow="Réflexions & propositions citoyennes"
        title="Cap sur Demain : construire le Tivaouane de demain"
        intro="Un espace ouvert pour partager vos réflexions de fond, débattre des priorités du territoire et formuler des propositions concrètes pour l’avenir de Tivaouane."
      >
        <Link href="/cap-sur-demain/partager" className={`btn-grand ${PILIERS.cap.bouton}`}>
          <Icon name="edit_note" className="text-title-md" />
          Partager une réflexion
        </Link>
        <span className="font-mono text-mono-sm">Consultatif · Restitution publique</span>
      </EntetePilier>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/demain-grande-mosquee.jpg"
        alt="Illustration : demain, une avenue piétonne arborée de Tivaouane mène à la grande mosquée"
        loading="lazy"
        className="w-full aspect-[4/3] md:aspect-[2/1] object-cover object-[50%_12%] rounded-xl bg-light-surface-container"
      />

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
