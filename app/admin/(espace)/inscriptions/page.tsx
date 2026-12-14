import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { Icon } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { dateFr } from '@/lib/format';

export const metadata: Metadata = { title: 'Inscriptions' };

export default async function InscriptionsPage() {
  await requireUser('formations');
  const rows = await query<{ id: number; code: string; nom: string; contact: string | null; quartier: string | null; titre: string; nb: number; total: number; quiz_score: number | null; quiz_total: number | null; auto_eval_avant: number | null; auto_eval_apres: number | null; termine_le: Date | null; created_at: Date }>(
    `SELECT e.id, e.code, e.nom, e.contact, q.nom AS quartier, f.titre, cardinality(e.lecons_terminees) AS nb,
       (SELECT count(*)::int FROM lessons l WHERE l.formation_id = f.id) AS total,
       e.quiz_score, e.quiz_total, e.auto_eval_avant, e.auto_eval_apres, e.termine_le, e.created_at
     FROM enrollments e JOIN formations f ON f.id = e.formation_id LEFT JOIN quartiers q ON q.id = e.quartier_id
     ORDER BY e.created_at DESC LIMIT 500`,
  );
  return (
    <AdminPage
      title="Inscriptions"
      intro="Feuille de présence et suivi des acquis. Les coordonnées ne servent qu’à l’organisation des séances."
      actions={<a href="/admin/export/inscriptions" className="btn-outline"><Icon name="download" /> Exporter en CSV</a>}
    >
      <Table head={['Code', 'Participant', 'Formation', 'Leçons', 'Quiz', 'Auto-éval.', 'Inscrit le', 'Terminé']} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <Td className="font-mono">{r.code}</Td>
            <Td>{r.nom}<span className="block text-light-on-surface-variant">{[r.contact, r.quartier].filter(Boolean).join(' · ')}</span></Td>
            <Td>{r.titre}</Td>
            <Td className="tabular-nums">{r.nb}/{r.total}</Td>
            <Td className="tabular-nums">{r.quiz_total ? `${r.quiz_score}/${r.quiz_total}` : '—'}</Td>
            <Td className="tabular-nums">{r.auto_eval_avant ?? '—'} → {r.auto_eval_apres ?? '—'}</Td>
            <Td className="whitespace-nowrap">{dateFr(r.created_at)}</Td>
            <Td className="whitespace-nowrap">{r.termine_le ? dateFr(r.termine_le) : '—'}</Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
