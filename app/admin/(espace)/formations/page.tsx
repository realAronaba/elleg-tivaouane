import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { Badge } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { MODALITES, SUJET_COURT } from '@/lib/constants';
import { listFormations } from '@/lib/data/formations';

export const metadata: Metadata = { title: 'Formations' };

export default async function AdminFormationsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireUser('formations');
  const { ok } = await searchParams;
  const items = await listFormations({ all: true });
  return (
    <AdminPage
      title="Formations"
      intro="Catalogue unique : une formation cochée « Digital » apparaît aussi dans Tivaouane Connect, sans double saisie."
      ok={ok}
      actions={<Link href="/admin/formations/nouveau" className="btn-secondary">Nouvelle formation</Link>}
    >
      <Table head={['Formation', 'Sujet', 'Modalité', 'Leçons', 'Inscrits', 'État']} empty={!items.length}>
        {items.map((f) => (
          <tr key={f.id}>
            <Td>
              <Link href={`/admin/formations/${f.id}`} className="font-label text-label-lg text-light-primary hover:underline">{f.titre}</Link>
              {f.digital && <span className="block font-mono text-mono-sm text-light-on-surface-variant">Tivaouane Connect</span>}
            </Td>
            <Td>{SUJET_COURT[f.sujet] ?? f.sujet}</Td>
            <Td>{MODALITES[f.modalite]}</Td>
            <Td className="tabular-nums">{f.nb_lecons}</Td>
            <Td className="tabular-nums">{f.nb_inscrits}{f.places ? ` / ${f.places}` : ''}</Td>
            <Td>{f.publiee ? <Badge tone="success">Publiée</Badge> : <Badge tone="neutral">Brouillon</Badge>}</Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
