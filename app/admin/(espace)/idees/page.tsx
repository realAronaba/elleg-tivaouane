import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { IdeaStatusBadge } from '@/components/status';
import { Chips } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { IDEA_STATUTS, type IdeaStatut } from '@/lib/constants';
import { query } from '@/lib/db';
import { dateFr } from '@/lib/format';

export const metadata: Metadata = { title: 'Idées citoyennes' };

export default async function AdminIdeesPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await requireUser('qualifier');
  const statut = (await searchParams).statut;
  const filtre = statut && statut in IDEA_STATUTS ? statut : undefined;
  const ideas = await query<{ id: number; reference: string; titre: string; quartier: string | null; theme: string; statut: IdeaStatut; moderation: string; soutiens: number; created_at: Date; nb_qualif: number }>(
    `SELECT i.id, i.reference, i.titre, q.nom AS quartier, i.theme, i.statut, i.moderation, i.soutiens, i.created_at,
       (SELECT count(*)::int FROM idea_qualifications x WHERE x.idea_id = i.id) AS nb_qualif
     FROM ideas i LEFT JOIN quartiers q ON q.id = i.quartier_id
     WHERE i.moderation <> 'masquee' ${filtre ? 'AND i.statut = $1' : ''}
     ORDER BY CASE WHEN i.statut IN ('deposee','en_discussion','a_l_etude') THEN 0 ELSE 1 END, i.created_at DESC`,
    filtre ? [filtre] : [],
  );

  return (
    <AdminPage title="Idées citoyennes" intro="Qualifiez chaque idée avec la grille des 8 critères, puis publiez une décision motivée.">
      <Chips
        items={[
          { href: '/admin/idees', label: 'Toutes', active: !filtre },
          ...Object.entries(IDEA_STATUTS).map(([k, s]) => ({ href: `/admin/idees?statut=${k}`, label: s.label, active: filtre === k })),
        ]}
      />
      <Table head={['Réf.', 'Idée', 'Quartier · thème', 'Statut', 'Soutiens', 'Grilles', 'Déposée']} empty={!ideas.length}>
        {ideas.map((i) => (
          <tr key={i.id}>
            <Td className="font-mono">{i.reference}</Td>
            <Td>
              <Link href={`/admin/idees/${i.id}`} className="font-label text-label-lg text-light-primary hover:underline">{i.titre}</Link>
              {i.moderation === 'en_attente' && <span className="block text-light-secondary">En attente de modération</span>}
            </Td>
            <Td>{i.quartier} · {i.theme}</Td>
            <Td><IdeaStatusBadge statut={i.statut} /></Td>
            <Td className="tabular-nums">{i.soutiens}</Td>
            <Td className="tabular-nums">{i.nb_qualif}</Td>
            <Td className="whitespace-nowrap">{dateFr(i.created_at)}</Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
