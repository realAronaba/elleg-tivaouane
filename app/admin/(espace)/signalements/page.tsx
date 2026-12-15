import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { Badge, Chips, Empty } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { REPORT_CIBLES, REPORT_MOTIFS } from '@/lib/constants';
import { query } from '@/lib/db';
import { dateFr } from '@/lib/format';
import { traiterSignalement } from '../../actions';

export const metadata: Metadata = { title: 'Signalements' };

const lien = (type: string, id: number, ref: string | null) =>
  ({
    idea: `/citoyen/${ref}`,
    reflection: `/cap-sur-demain/${id}`,
    comment: null,
    service: `/admin/services/${id}`,
    opportunity: `/admin/opportunites/${id}`,
    formation: `/admin/formations/${id}`,
    pro: `/admin/annuaire/${id}`,
  })[type] ?? null;

export default async function SignalementsPage({ searchParams }: { searchParams: Promise<{ ok?: string; tous?: string }> }) {
  await requireUser('signalements');
  const { ok, tous } = await searchParams;
  const rows = await query<{ id: number; cible_type: string; cible_id: number; motif: string; details: string | null; contact: string | null; statut: string; reponse: string | null; created_at: Date; ref: string | null; titre: string | null }>(
    `SELECT r.*, i.reference AS ref,
       coalesce(i.titre, rf.titre, s.titre, o.titre, f.titre, a.nom, left(c.contenu, 80)) AS titre
     FROM reports r
     LEFT JOIN ideas i ON r.cible_type = 'idea' AND i.id = r.cible_id
     LEFT JOIN reflections rf ON r.cible_type = 'reflection' AND rf.id = r.cible_id
     LEFT JOIN services s ON r.cible_type = 'service' AND s.id = r.cible_id
     LEFT JOIN opportunities o ON r.cible_type = 'opportunity' AND o.id = r.cible_id
     LEFT JOIN formations f ON r.cible_type = 'formation' AND f.id = r.cible_id
     LEFT JOIN comments c ON r.cible_type = 'comment' AND c.id = r.cible_id
     LEFT JOIN annuaire a ON r.cible_type = 'pro' AND a.id = r.cible_id
     ${tous ? '' : "WHERE r.statut = 'ouvert'"}
     ORDER BY r.created_at DESC LIMIT 200`,
  );
  return (
    <AdminPage title="Signalements" intro="Erreurs d’information et contenus signalés par les habitants. Corrigez la fiche concernée, puis clôturez avec une réponse." ok={ok}>
      <Chips items={[{ href: '/admin/signalements', label: 'Ouverts', active: !tous }, { href: '/admin/signalements?tous=1', label: 'Tous', active: !!tous }]} />
      {rows.length === 0 && <Empty>Aucun signalement ouvert.</Empty>}
      {rows.map((r) => {
        const href = lien(r.cible_type, r.cible_id, r.ref);
        return (
          <article key={r.id} className="card flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="eyebrow">{REPORT_CIBLES[r.cible_type]} · {REPORT_MOTIFS[r.motif as keyof typeof REPORT_MOTIFS] ?? r.motif}</span>
              <span className="flex items-center gap-gutter-sm">
                <Badge tone={r.statut === 'ouvert' ? 'warning' : r.statut === 'traite' ? 'success' : 'neutral'}>{r.statut === 'ouvert' ? 'Ouvert' : r.statut === 'traite' ? 'Traité' : 'Rejeté'}</Badge>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">{dateFr(r.created_at)}</span>
              </span>
            </div>
            <h2 className="font-title text-title-md">{href ? <Link href={href} className="hover:underline">{r.titre}</Link> : r.titre}</h2>
            {r.details && <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{r.details}</p>}
            {r.contact && <p className="font-body text-body-sm">Contact du signalant : {r.contact}</p>}
            {r.reponse && <p className="font-body text-body-sm">Réponse : {r.reponse}</p>}
            {r.statut === 'ouvert' && (
              <form action={traiterSignalement} className="flex flex-col md:flex-row gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <input type="hidden" name="id" value={r.id} />
                <input name="reponse" placeholder="Réponse ou action menée (ex. fiche corrigée le…)" className="input flex-1" aria-label="Réponse" />
                <button name="statut" value="traite" className="btn-primary">Marquer traité</button>
                <button name="statut" value="rejete" className="btn-ghost">Rejeter</button>
              </form>
            )}
          </article>
        );
      })}
    </AdminPage>
  );
}
