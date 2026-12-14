import type { Metadata } from 'next';
import { Empty, Icon, Main } from '@/components/ui';
import { listRelais } from '@/lib/data/catalog';

export const metadata: Metadata = { title: 'Relais de quartier' };
export const dynamic = 'force-dynamic';

export default async function RelaisPage() {
  const relais = await listRelais();
  return (
    <Main>
      <div className="flex flex-col gap-gutter-xs max-w-2xl">
        <span className="eyebrow">Inclusion · Accompagnement hors ligne</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Relais de quartier</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Pas de smartphone, pas à l’aise avec l’écrit ou le numérique ? Des personnes vous accueillent près de chez vous pour déposer une idée, trouver une démarche ou suivre une formation.
        </p>
      </div>
      {relais.length === 0 ? (
        <Empty>Les relais seront bientôt annoncés.</Empty>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {relais.map((r) => (
            <article key={r.id} className="card flex flex-col gap-gutter-sm">
              <span className="eyebrow">{r.quartier}</span>
              <h2 className="font-title text-title-lg">{r.nom}</h2>
              <p className="font-body text-body-md flex items-start gap-gutter-xs"><Icon name="location_on" className="text-light-primary" />{r.adresse}</p>
              <p className="font-body text-body-md flex items-start gap-gutter-xs"><Icon name="schedule" className="text-light-primary" />{r.horaires}</p>
              {r.contact && <p className="font-body text-body-md flex items-start gap-gutter-xs"><Icon name="call" className="text-light-primary" />{r.contact}</p>}
              <p className="font-body text-body-sm text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant">{r.services}</p>
            </article>
          ))}
        </section>
      )}
    </Main>
  );
}
