import Link from 'next/link';
import type { Metadata } from 'next';
import { EntetePilier, PILIERS } from '@/components/Pilier';
import { Chips, Empty, Icon, Main } from '@/components/ui';
import { IdeaStatusBadge } from '@/components/status';
import { GROUPES, countPublicIdeas, listPublicIdeas } from '@/lib/data/ideas';
import { getQuartiers } from '@/lib/data/quartiers';
import { dateFr, pluriel } from '@/lib/format';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Citoyen' };
export const dynamic = 'force-dynamic';

type Search = Promise<{ statut?: string; quartier?: string }>;

export default async function CitoyenPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const groupe = sp.statut && GROUPES[sp.statut] ? sp.statut : undefined;
  const quartierId = entier(sp.quartier) || undefined;
  const [ideas, counts, quartiers] = await Promise.all([
    listPublicIdeas({ groupe, quartierId }),
    countPublicIdeas(quartierId),
    getQuartiers(),
  ]);

  const href = (statut?: string) => {
    const p = new URLSearchParams();
    if (statut) p.set('statut', statut);
    if (quartierId) p.set('quartier', String(quartierId));
    const s = p.toString();
    return s ? `/citoyen?${s}` : '/citoyen';
  };

  return (
    <Main>
      <EntetePilier
        pilier="citoyen"
        eyebrow="Pilier 1 · Participation de proximité"
        title="Citoyen"
        intro="Déposez une idée ou signalez un besoin de quartier. Chaque contribution est modérée, suivie par un statut clair et reçoit une réponse motivée."
      >
        <Link href="/citoyen/deposer" className={`btn-grand ${PILIERS.citoyen.bouton}`}>
          <Icon name="add_circle" className="text-title-md" />
          Déposer une idée
        </Link>
      </EntetePilier>

      <section className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {['Déposer une idée ou un besoin', 'Modération et doublons vérifiés', 'Réponse motivée transparente', 'Mise en œuvre et suivi public'].map((t, i) => (
            <li key={t} className="flex items-center gap-gutter-sm">
              <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-label text-label-md shrink-0 ${i === 3 ? 'bg-light-secondary text-light-on-secondary' : 'bg-light-primary text-light-on-primary'}`}>
                {i + 1}
              </span>
              <span className="font-body text-body-sm text-light-on-surface">{t}</span>
            </li>
          ))}
        </ol>
        <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Les soutiens en ligne reflètent un intérêt citoyen mais ne valent pas décision budgétaire ou engagement municipal.
          </p>
          <Link href="/charte#qualification" className="font-mono text-mono-sm text-light-primary hover:underline shrink-0">
            Critères de qualification
          </Link>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <Chips
          items={[
            { href: href(), label: `Toutes (${counts.total})`, active: !groupe },
            ...Object.entries(GROUPES).map(([k, g]) => ({ href: href(k), label: `${g.label} (${counts.groupes[k] ?? 0})`, active: groupe === k })),
          ]}
        />
        <form method="get" action="/citoyen" className="flex items-center gap-gutter-sm">
          {groupe && <input type="hidden" name="statut" value={groupe} />}
          <label htmlFor="quartier-select" className="font-label text-label-md text-light-on-surface-variant">Quartier :</label>
          <select id="quartier-select" name="quartier" defaultValue={quartierId ?? ''} className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface py-gutter-xs pl-gutter-md pr-gutter-xl">
            <option value="">Tous les quartiers</option>
            {quartiers.map((q) => (
              <option key={q.id} value={q.id}>{q.nom}</option>
            ))}
          </select>
          <button type="submit" className="btn-outline py-gutter-xs">Filtrer</button>
        </form>
      </section>

      {ideas.length === 0 ? (
        <Empty>
          Aucune idée publiée pour ce filtre. <Link href="/citoyen/deposer" className="text-light-primary underline">Soyez le premier à en déposer une.</Link>
        </Empty>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {ideas.map((i) => {
            const closed = i.statut === 'non_retenue';
            return (
              <article key={i.id} className="h-full card flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {i.reference} · {i.quartier ?? 'Tivaouane'} · {i.theme}
                      </span>
                      <h2 className="font-title text-title-lg text-light-on-surface">
                        <Link href={`/citoyen/${i.reference}`} className="hover:underline">{i.titre}</Link>
                      </h2>
                    </div>
                    <IdeaStatusBadge statut={i.statut} />
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant">{i.solution ?? i.probleme}</p>
                  {i.reponse_texte && (
                    <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                      <span className={`font-label text-label-md ${closed ? 'text-light-on-surface' : 'text-light-primary'}`}>
                        {i.reponse_titre ?? (closed ? 'Motif de clôture transparent' : 'Réponse motivée · Coordination ËLLËG')}
                      </span>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{i.reponse_texte}</p>
                    </div>
                  )}
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {closed && i.decided_at
                      ? `Clôturé le ${dateFr(i.decided_at)}`
                      : `${pluriel(i.nb_commentaires, 'commentaire modéré', 'commentaires modérés')} · ${pluriel(i.soutiens, 'soutien')} · ${dateFr(i.created_at)}`}
                  </span>
                  <Link href={`/citoyen/${i.reference}`} className="btn-outline">
                    {i.statut === 'retenue' ? 'Voir le suivi' : closed ? 'Voir le détail' : 'Participer'}
                  </Link>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </Main>
  );
}
