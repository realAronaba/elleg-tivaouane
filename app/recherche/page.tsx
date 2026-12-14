import Link from 'next/link';
import type { Metadata } from 'next';
import { Empty, Icon, Main } from '@/components/ui';
import { query } from '@/lib/db';

export const metadata: Metadata = { title: 'Recherche' };
export const dynamic = 'force-dynamic';

type Hit = { kind: string; titre: string; extrait: string; href: string };

const KINDS: Record<string, { label: string; icon: string }> = {
  service: { label: 'Services', icon: 'fact_check' },
  formation: { label: 'Formations', icon: 'school' },
  opportunite: { label: 'Opportunités', icon: 'work' },
  idee: { label: 'Idées citoyennes', icon: 'campaign' },
  reflexion: { label: 'Cap sur Demain', icon: 'eco' },
};

// Recherche transversale sur le socle unique (catalogue, fiches, contributions publiées).
async function search(q: string): Promise<Hit[]> {
  return query<Hit>(
    `WITH t AS (SELECT websearch_to_tsquery('french', $1) AS tsq, '%' || $1 || '%' AS likeq)
     SELECT * FROM (
       SELECT 'service' AS kind, s.titre, s.resume AS extrait, '/services?fiche=' || s.id AS href,
              ts_rank(s.recherche, t.tsq) AS rank
       FROM services s, t WHERE s.publiee AND (s.recherche @@ t.tsq OR s.titre ILIKE t.likeq)
       UNION ALL
       SELECT 'formation', f.titre, f.resume, '/academy/' || f.slug,
              ts_rank(to_tsvector('french', f.titre || ' ' || f.resume || ' ' || f.objectifs), t.tsq)
       FROM formations f, t WHERE f.publiee AND (to_tsvector('french', f.titre || ' ' || f.resume || ' ' || f.objectifs) @@ t.tsq OR f.titre ILIKE t.likeq)
       UNION ALL
       SELECT 'opportunite', o.titre, o.description, '/opportunites/' || o.id,
              ts_rank(to_tsvector('french', o.titre || ' ' || o.description || ' ' || o.organisation), t.tsq)
       FROM opportunities o, t
       WHERE o.publiee AND coalesce(o.date_limite, o.date_evenement, current_date) >= current_date
         AND (to_tsvector('french', o.titre || ' ' || o.description || ' ' || o.organisation) @@ t.tsq OR o.titre ILIKE t.likeq)
       UNION ALL
       SELECT 'idee', i.titre, coalesce(i.solution, i.probleme), '/citoyen/' || i.reference,
              ts_rank(to_tsvector('french', i.titre || ' ' || i.probleme || ' ' || coalesce(i.solution, '')), t.tsq)
       FROM ideas i, t WHERE i.moderation = 'publiee'
         AND (to_tsvector('french', i.titre || ' ' || i.probleme || ' ' || coalesce(i.solution, '')) @@ t.tsq OR i.titre ILIKE t.likeq)
       UNION ALL
       SELECT 'reflexion', r.titre, r.contenu, '/cap-sur-demain/' || r.id,
              ts_rank(to_tsvector('french', r.titre || ' ' || r.contenu), t.tsq)
       FROM reflections r, t WHERE r.moderation = 'publiee'
         AND (to_tsvector('french', r.titre || ' ' || r.contenu) @@ t.tsq OR r.titre ILIKE t.likeq)
     ) hits ORDER BY rank DESC LIMIT 40`,
    [q],
  );
}

export default async function RecherchePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim().slice(0, 100) ?? '';
  const hits = q ? await search(q) : [];
  const groups = Object.keys(KINDS)
    .map((k) => ({ k, items: hits.filter((h) => h.kind === k) }))
    .filter((g) => g.items.length);

  return (
    <Main>
      <div className="flex flex-col gap-gutter-md max-w-3xl">
        <h1 className="font-display text-display-md-mobile md:text-display-md">Recherche</h1>
        <form role="search" action="/recherche" className="flex items-center gap-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xs focus-within:border-light-secondary">
          <Icon name="search" className="text-light-on-surface-variant pl-gutter-sm" />
          <input type="search" name="q" defaultValue={q} required aria-label="Rechercher" placeholder="Un service, une formation, une idée…" className="w-full border-0 bg-transparent text-body-md focus:ring-0" />
          <button type="submit" className="btn-secondary shrink-0">Rechercher</button>
        </form>
        {q && <p className="font-mono text-mono-sm text-light-on-surface-variant">{hits.length} résultat{hits.length > 1 ? 's' : ''} pour « {q} »</p>}
      </div>

      {q && hits.length === 0 && (
        <Empty>
          Aucun résultat. Essayez un mot plus simple, ou <Link href="/citoyen/deposer" className="text-light-primary underline">signalez ce besoin sur Citoyen</Link>.
        </Empty>
      )}

      {groups.map(({ k, items }) => (
        <section key={k} className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md flex items-center gap-gutter-sm">
            <Icon name={KINDS[k].icon} className="text-light-primary" /> {KINDS[k].label}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {items.map((h) => (
              <Link key={h.href} href={h.href} className="card flex flex-col gap-gutter-xs hover:border-light-primary">
                <h3 className="font-title text-title-md">{h.titre}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">{h.extrait}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </Main>
  );
}
