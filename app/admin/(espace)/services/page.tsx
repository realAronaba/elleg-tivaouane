import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { Badge } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { DOMAINES } from '@/lib/constants';
import { searchServices } from '@/lib/data/catalog';
import { dateFr, joursRestants } from '@/lib/format';

export const metadata: Metadata = { title: 'Fiches services' };

export default async function AdminServicesPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireUser('contenus');
  const { ok } = await searchParams;
  const services = await searchServices({ all: true });
  return (
    <AdminPage
      title="Fiches services"
      intro="Chaque fiche affiche sa source, son référent et sa date de vérification. Revérifiez les fiches de plus de 90 jours."
      ok={ok}
      actions={<Link href="/admin/services/nouveau" className="btn-secondary">Nouvelle fiche</Link>}
    >
      <Table head={['Réf.', 'Titre', 'Domaine', 'Vérifiée', 'État']} empty={!services.length}>
        {services.map((s) => (
          <tr key={s.id}>
            <Td className="font-mono">{s.reference}</Td>
            <Td><Link href={`/admin/services/${s.id}`} className="font-label text-label-lg text-light-primary hover:underline">{s.titre}</Link></Td>
            <Td>{DOMAINES[s.domaine as keyof typeof DOMAINES] ?? s.domaine}</Td>
            <Td className="whitespace-nowrap">
              {dateFr(s.verifie_le)} {joursRestants(s.verifie_le) < -90 && <Badge tone="warning">À revérifier</Badge>}
            </Td>
            <Td>{s.publiee ? <Badge tone="success">Publiée</Badge> : <Badge tone="neutral">Brouillon</Badge>}</Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
