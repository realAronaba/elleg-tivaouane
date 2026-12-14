import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';

export const metadata: Metadata = { title: 'Journal' };

export default async function JournalPage() {
  await requireUser('utilisateurs');
  const rows = await query<{ id: number; nom: string | null; action: string; cible: string | null; details: unknown; created_at: Date }>(
    `SELECT a.id, u.nom, a.action, a.cible, a.details, a.created_at FROM audit_log a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 300`,
  );
  return (
    <AdminPage title="Journal des actions" intro="Toutes les actions d’administration sont enregistrées (300 dernières).">
      <Table head={['Date', 'Membre', 'Action', 'Cible', 'Détails']} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <Td className="whitespace-nowrap font-mono">{new Date(r.created_at).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })}</Td>
            <Td>{r.nom ?? '—'}</Td>
            <Td>{r.action}</Td>
            <Td className="font-mono">{r.cible}</Td>
            <Td className="font-mono text-light-on-surface-variant">{r.details ? JSON.stringify(r.details) : ''}</Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
