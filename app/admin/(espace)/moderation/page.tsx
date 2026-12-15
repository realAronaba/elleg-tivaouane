import Link from 'next/link';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { Empty } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { dateFr } from '@/lib/format';
import { moderer } from '../../actions';

export const metadata: Metadata = { title: 'Modération' };

type Item = { type: 'idea' | 'reflection' | 'comment'; id: number; titre: string; contenu: string; auteur: string; contact: string | null; created_at: Date; contexte: string | null; lien: string | null };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireUser('moderer');
  const { ok } = await searchParams;
  const items = await query<Item>(`
    SELECT 'idea' AS type, i.id, i.reference || ' · ' || i.titre AS titre,
           i.probleme || coalesce(E'\n\nSolution : ' || i.solution, '') AS contenu, i.auteur_nom AS auteur, i.auteur_contact AS contact,
           i.created_at, q.nom AS contexte, NULL AS lien
    FROM ideas i LEFT JOIN quartiers q ON q.id = i.quartier_id WHERE i.moderation = 'en_attente'
    UNION ALL
    SELECT 'reflection', r.id, r.titre, r.contenu, r.auteur_nom, r.auteur_contact, r.created_at, r.theme, NULL
    FROM reflections r WHERE r.moderation = 'en_attente'
    UNION ALL
    SELECT 'comment', c.id, 'Commentaire', c.contenu, c.auteur_nom, NULL, c.created_at,
           coalesce(i.titre, r.titre),
           CASE WHEN c.cible_type = 'idea' THEN '/citoyen/' || i.reference ELSE '/cap-sur-demain/' || r.id END
    FROM comments c
    LEFT JOIN ideas i ON c.cible_type = 'idea' AND i.id = c.cible_id
    LEFT JOIN reflections r ON c.cible_type = 'reflection' AND r.id = c.cible_id
    WHERE c.moderation = 'en_attente'
    ORDER BY created_at`);

  const pro = (await query<{ n: number }>(`SELECT count(*)::int AS n FROM annuaire WHERE moderation = 'en_attente'`))[0].n;
  const LABEL = { idea: 'Idée citoyenne', reflection: 'Réflexion · Cap sur Demain', comment: 'Commentaire / contribution' };

  return (
    <AdminPage
      title="Modération"
      intro="Vérifiez le respect de la charte et l’absence de doublon avant publication. Un masquage doit toujours être motivé : le motif est visible par l’auteur."
      ok={ok}
    >
      {pro > 0 && (
        <Link href="/admin/annuaire?etat=en_attente" className="panel font-label text-label-lg text-light-primary hover:underline">
          {pro} inscription{pro > 1 ? 's' : ''} à l’annuaire des artisans et commerçants en attente →
        </Link>
      )}
      {items.length === 0 ? (
        <Empty>Aucun contenu en attente. 🎉</Empty>
      ) : (
        items.map((it) => (
          <article key={`${it.type}-${it.id}`} className="card flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="eyebrow">{LABEL[it.type]}{it.contexte ? ` · ${it.contexte}` : ''}</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">{dateFr(it.created_at)}</span>
            </div>
            <h2 className="font-title text-title-lg">{it.titre}</h2>
            {it.lien && <Link href={it.lien} className="font-label text-label-md text-light-primary hover:underline">Voir la page concernée</Link>}
            <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{it.contenu}</p>
            <p className="font-body text-body-sm">Auteur : {it.auteur}{it.contact ? ` · contact privé : ${it.contact}` : ''}</p>
            <div className="flex flex-col md:flex-row gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <form action={moderer}>
                <input type="hidden" name="type" value={it.type} />
                <input type="hidden" name="id" value={it.id} />
                <input type="hidden" name="decision" value="publiee" />
                <button className="btn-primary">Publier</button>
              </form>
              <form action={moderer} className="flex flex-1 gap-gutter-sm">
                <input type="hidden" name="type" value={it.type} />
                <input type="hidden" name="id" value={it.id} />
                <input type="hidden" name="decision" value="masquee" />
                <input name="motif" required placeholder="Motif du masquage (ex. doublon de CIT-004, propos irrespectueux…)" className="input flex-1" aria-label="Motif du masquage" />
                <button className="btn-danger">Masquer</button>
              </form>
            </div>
          </article>
        ))
      )}
    </AdminPage>
  );
}
