import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { ReflectionStatusBadge } from '@/components/status';
import { Empty } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { REFLECTION_STATUTS, REFLECTION_THEME_COURT } from '@/lib/constants';
import { query } from '@/lib/db';
import type { Reflection } from '@/lib/data/catalog';
import { majReflexion } from '../../actions';

export const metadata: Metadata = { title: 'Cap sur Demain' };

export default async function AdminReflexionsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireUser('decider');
  const { ok } = await searchParams;
  const items = await query<Reflection>(
    `SELECT r.*, (SELECT count(*)::int FROM comments c WHERE c.cible_type = 'reflection' AND c.cible_id = r.id AND c.moderation = 'publiee') AS nb_contributions
     FROM reflections r WHERE r.moderation = 'publiee' ORDER BY CASE r.statut WHEN 'en_debat' THEN 0 ELSE 1 END, r.created_at DESC`,
  );
  return (
    <AdminPage title="Cap sur Demain" intro="Rédigez la synthèse des contributions et restituez-la publiquement. Une synthèse reste consultative." ok={ok}>
      {items.length === 0 && <Empty>Aucune réflexion publiée.</Empty>}
      {items.map((r) => (
        <article key={r.id} className="card flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="eyebrow">{REFLECTION_THEME_COURT[r.theme]} · {r.type} · {r.nb_contributions} contributions</span>
            <ReflectionStatusBadge statut={r.statut} />
          </div>
          <h2 className="font-title text-title-lg"><Link href={`/cap-sur-demain/${r.id}`} target="_blank" className="hover:underline">{r.titre}</Link></h2>
          <form action={majReflexion} className="flex flex-col gap-gutter-sm">
            <input type="hidden" name="id" value={r.id} />
            <label className="sr-only" htmlFor={`syn-${r.id}`}>Synthèse</label>
            <textarea id={`syn-${r.id}`} name="synthese" rows={3} defaultValue={r.synthese ?? ''} className="input" placeholder="Synthèse des contributions : convergences, points de vigilance, suites possibles…" />
            <div className="flex flex-wrap gap-gutter-sm items-center">
              <select name="statut" defaultValue={r.statut} className="input w-auto" aria-label="Statut">
                {Object.entries(REFLECTION_STATUTS).map(([k, s]) => (
                  <option key={k} value={k}>{s.label}</option>
                ))}
              </select>
              <button className="btn-primary">Enregistrer</button>
            </div>
          </form>
        </article>
      ))}
    </AdminPage>
  );
}
