import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin';
import { IdeaStatusBadge } from '@/components/status';
import { Field, Notice } from '@/components/ui';
import { can, requireUser } from '@/lib/auth';
import { CRITERES, IDEA_STATUTS } from '@/lib/constants';
import { getIdea, getQualifications } from '@/lib/data/ideas';
import { dateFr } from '@/lib/format';
import { deciderIdee, qualifierIdee } from '../../../actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Qualifier une idée' };

export default async function AdminIdeePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const user = await requireUser('qualifier');
  const idea = await getIdea(entier((await params).id));
  if (!idea) notFound();
  const qualifs = await getQualifications(idea.id);
  const { ok } = await searchParams;
  const moyenne = (c: Record<string, number>) => (Object.values(c).reduce((s, v) => s + Number(v), 0) / CRITERES.length).toFixed(1);

  return (
    <AdminPage title={`${idea.reference} · ${idea.titre}`} ok={ok} actions={<Link href={`/citoyen/${idea.reference}`} className="btn-outline" target="_blank">Voir la page publique</Link>}>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <IdeaStatusBadge statut={idea.statut} />
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {idea.quartier} · {idea.theme} · par {idea.auteur_nom}{idea.auteur_contact ? ` (contact privé : ${idea.auteur_contact})` : ''} · {dateFr(idea.created_at)} · {idea.soutiens} soutiens
        </span>
      </div>
      {idea.moderation === 'en_attente' && <Notice tone="warning">Cette idée n’est pas encore publiée : passez d’abord par la <Link href="/admin/moderation" className="underline">modération</Link>.</Notice>}

      <section className="card grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div><h2 className="font-label text-label-lg">Besoin</h2><p className="font-body text-body-sm text-light-on-surface-variant whitespace-pre-line">{idea.probleme}</p></div>
        <div><h2 className="font-label text-label-lg">Solution</h2><p className="font-body text-body-sm text-light-on-surface-variant whitespace-pre-line">{idea.solution ?? '—'}</p></div>
        <div><h2 className="font-label text-label-lg">Besoins</h2><p className="font-body text-body-sm text-light-on-surface-variant whitespace-pre-line">{idea.besoins ?? '—'}</p></div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg items-start">
        <section className="card flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg">Grille de qualification</h2>
            <p className="field-hint">0 = non · 1 = faible · 2 = plutôt oui · 3 = tout à fait. La dernière grille est publiée avec la décision.</p>
          </div>
          <form action={qualifierIdee} className="flex flex-col gap-gutter-sm">
            <input type="hidden" name="idea_id" value={idea.id} />
            {CRITERES.map((c) => (
              <fieldset key={c.key} className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <legend className="sr-only">{c.label}</legend>
                <span className="font-body text-body-sm flex-1 min-w-[12rem]">{c.label}</span>
                <span className="flex gap-gutter-xs">
                  {[0, 1, 2, 3].map((n) => (
                    <label key={n} className="flex items-center gap-1 px-gutter-sm py-1 rounded-md border border-light-outline-variant has-[:checked]:bg-light-primary has-[:checked]:text-light-on-primary cursor-pointer font-mono text-mono-sm">
                      <input type="radio" name={c.key} value={n} defaultChecked={n === Number(qualifs[0]?.criteres[c.key] ?? 0)} className="sr-only" />
                      {n}
                    </label>
                  ))}
                </span>
              </fieldset>
            ))}
            <Field label="Avis motivé" htmlFor="avis">
              <textarea id="avis" name="avis" rows={3} className="input" placeholder="Points forts, risques, doublons identifiés, suggestions de reformulation…" />
            </Field>
            <Field label="Recommandation" htmlFor="decision">
              <select id="decision" name="decision" className="input" defaultValue="avis">
                <option value="avis">Avis consultatif</option>
                <option value="retenir">Recommander de retenir</option>
                <option value="reformuler">Recommander une reformulation</option>
                <option value="ne_pas_retenir">Recommander de ne pas retenir</option>
              </select>
            </Field>
            <button className="btn-primary self-start">Enregistrer la grille</button>
          </form>
        </section>

        <div className="flex flex-col gap-gutter-lg">
          <section className="card flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg">Statut et réponse publique</h2>
            {can(user, 'decider') ? (
              <form action={deciderIdee} className="flex flex-col gap-gutter-sm">
                <input type="hidden" name="idea_id" value={idea.id} />
                <Field label="Statut" htmlFor="statut">
                  <select id="statut" name="statut" defaultValue={idea.statut} className="input">
                    {Object.entries(IDEA_STATUTS).map(([k, s]) => (
                      <option key={k} value={k}>{s.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Titre de la réponse" htmlFor="reponse_titre" hint="Ex. : Réponse motivée · Coordination ËLLËG, Point d’avancement, Motif de clôture transparent">
                  <input id="reponse_titre" name="reponse_titre" defaultValue={idea.reponse_titre ?? ''} className="input" />
                </Field>
                <Field label="Réponse motivée (publique)" htmlFor="reponse_texte" hint="Obligatoire pour retenir, ne pas retenir ou demander une reformulation.">
                  <textarea id="reponse_texte" name="reponse_texte" rows={4} defaultValue={idea.reponse_texte ?? ''} className="input" />
                </Field>
                <p className="field-hint">Rappel : ne jamais présenter une décision ËLLËG comme un engagement municipal.</p>
                <button className="btn-secondary self-start">Publier le statut</button>
              </form>
            ) : (
              <Notice tone="info">Votre rôle permet de donner un avis ; la décision revient à l’équipe d’animation.</Notice>
            )}
          </section>

          <section className="card flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg">Historique des grilles</h2>
            {qualifs.length === 0 && <p className="field-hint">Aucune grille pour l’instant.</p>}
            {qualifs.map((q, i) => (
              <div key={i} className="border-t border-light-outline-variant pt-gutter-sm">
                <p className="font-label text-label-md">{q.auteur ?? 'Équipe'} · {dateFr(q.created_at)} · moyenne {moyenne(q.criteres)}/3 · {q.decision.replace(/_/g, ' ')}</p>
                {q.avis && <p className="font-body text-body-sm text-light-on-surface-variant">{q.avis}</p>}
              </div>
            ))}
          </section>
        </div>
      </div>
    </AdminPage>
  );
}
