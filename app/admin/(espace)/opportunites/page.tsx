import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { Badge } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { OPP_TYPES } from '@/lib/constants';
import { listOpportunities } from '@/lib/data/catalog';
import { dateFr, joursRestants } from '@/lib/format';

export const metadata: Metadata = { title: 'Opportunités' };

export default async function AdminOppsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireUser('contenus');
  const { ok } = await searchParams;
  const items = await listOpportunities({ all: true });
  return (
    <AdminPage
      title="Opportunités"
      intro="Les annonces sont retirées automatiquement du site public dès que leur date limite (ou la date de l’événement) est passée."
      ok={ok}
      actions={<Link href="/admin/opportunites/nouveau" className="btn-secondary">Nouvelle annonce</Link>}
    >
      <Table head={['Type', 'Titre', 'Organisation', 'Échéance', 'État']} empty={!items.length}>
        {items.map((o) => {
          const date = o.date_limite ?? o.date_evenement;
          const echue = date ? joursRestants(date) < 0 : false;
          return (
            <tr key={o.id}>
              <Td>{OPP_TYPES[o.type].label}</Td>
              <Td><Link href={`/admin/opportunites/${o.id}`} className="font-label text-label-lg text-light-primary hover:underline">{o.titre}</Link></Td>
              <Td>{o.organisation}</Td>
              <Td className="whitespace-nowrap">{date ? dateFr(date) : '—'}</Td>
              <Td>{!o.publiee ? <Badge tone="neutral">Brouillon</Badge> : echue ? <Badge tone="error">Échue</Badge> : <Badge tone="success">En ligne</Badge>}</Td>
            </tr>
          );
        })}
      </Table>
    </AdminPage>
  );
}
