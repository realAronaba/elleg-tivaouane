import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage, ModerationBadge, Table, Td } from '@/components/admin';
import { BadgeVerifie } from '@/components/FicheProCard';
import { Chips } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { ANNUAIRE_CATEGORIES } from '@/lib/constants';
import { listAnnuaire } from '@/lib/data/annuaire';
import { dateFr } from '@/lib/format';

export const metadata: Metadata = { title: 'Annuaire' };

const ETATS = { en_attente: 'En attente', publiee: 'Publiées', masquee: 'Masquées' } as const;

export default async function AdminAnnuairePage({ searchParams }: { searchParams: Promise<{ ok?: string; etat?: string; q?: string }> }) {
  await requireUser('annuaire');
  const { ok, etat, q } = await searchParams;
  const filtre = etat && etat in ETATS ? etat : undefined;
  const fiches = await listAnnuaire({ all: true, moderation: filtre, q: q?.trim() || undefined });

  return (
    <AdminPage
      title="Annuaire des artisans et commerçants"
      intro="Publiez les inscriptions conformes à la charte, puis attribuez le badge « Vérifié » après un contrôle sur place ou par téléphone. Revérifiez les fiches tous les 12 mois."
      ok={ok}
      actions={<Link href="/services/annuaire" className="btn-ghost">Voir l’annuaire public</Link>}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <Chips
          items={[
            { href: '/admin/annuaire', label: 'Toutes', active: !filtre },
            ...Object.entries(ETATS).map(([k, label]) => ({ href: `/admin/annuaire?etat=${k}`, label, active: filtre === k })),
          ]}
        />
        <form action="/admin/annuaire" className="flex gap-gutter-sm">
          {filtre && <input type="hidden" name="etat" value={filtre} />}
          <input type="search" name="q" defaultValue={q} placeholder="Nom, métier…" aria-label="Rechercher une fiche" className="input" />
          <button className="btn-outline">Chercher</button>
        </form>
      </div>
      <Table head={['Réf.', 'Activité', 'Catégorie', 'Quartier', 'Inscrite', 'Modération', 'Vérification']} empty={!fiches.length}>
        {fiches.map((f) => (
          <tr key={f.id}>
            <Td className="font-mono">{f.reference}</Td>
            <Td>
              <Link href={`/admin/annuaire/${f.id}`} className="font-label text-label-lg text-light-primary hover:underline">{f.nom}</Link>
              <span className="block text-light-on-surface-variant">{f.metier} · {f.telephone}</span>
            </Td>
            <Td>{ANNUAIRE_CATEGORIES[f.categorie as keyof typeof ANNUAIRE_CATEGORIES] ?? f.categorie}</Td>
            <Td>{f.quartier ?? '—'}</Td>
            <Td className="whitespace-nowrap">{dateFr(f.created_at)}</Td>
            <Td><ModerationBadge etat={f.moderation} /></Td>
            <Td><BadgeVerifie fiche={f} /></Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
