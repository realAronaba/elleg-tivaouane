import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { IdeaStatusBadge } from '@/components/status';
import { Field, Icon, Main, Notice } from '@/components/ui';
import { CRITERES } from '@/lib/constants';
import { getIdeaByRef, getPublicComments, getQualifications } from '@/lib/data/ideas';
import { dateFr, pluriel } from '@/lib/format';
import { getVisitorId } from '@/lib/visitor';
import { one } from '@/lib/db';
import { commenter } from '@/app/actions/comments';
import { soutenirIdee } from '../actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ ref: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const idea = await getIdeaByRef((await params).ref);
  return { title: idea && idea.moderation === 'publiee' ? idea.titre : 'Idée citoyenne' };
}

const ETAPES = [
  { key: 'depot', label: 'Déposée' },
  { key: 'qualif', label: 'En qualification' },
  { key: 'decision', label: 'Décision motivée' },
  { key: 'suivi', label: 'Mise en œuvre' },
];

function etapeIndex(statut: string) {
  if (statut === 'deposee') return 0;
  if (statut === 'en_discussion' || statut === 'a_l_etude') return 1;
  if (statut === 'retenue') return 3;
  return 2;
}

export default async function IdeaPage({ params }: { params: Params }) {
  const idea = await getIdeaByRef((await params).ref);
  if (!idea) notFound();

  if (idea.moderation !== 'publiee') {
    return (
      <Main narrow>
        <Link href="/citoyen" className="font-label text-label-md text-light-primary hover:underline">← Retour aux idées</Link>
        <span className="eyebrow">{idea.reference}</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">{idea.titre}</h1>
        {idea.moderation === 'en_attente' ? (
          <Notice tone="warning" title="En cours de vérification">
            Cette idée a bien été reçue le {dateFr(idea.created_at)}. Elle sera publiée après relecture par l’équipe de modération.
          </Notice>
        ) : (
          <Notice tone="error" title="Contribution non publiée">
            {idea.moderation_motif ?? 'Cette contribution ne respecte pas la charte de participation.'} Vous pouvez la reformuler et la déposer à nouveau.
          </Notice>
        )}
      </Main>
    );
  }

  const visitor = await getVisitorId();
  const [comments, qualifs, dejaSoutenu] = await Promise.all([
    getPublicComments('idea', idea.id),
    getQualifications(idea.id),
    visitor ? one('SELECT 1 FROM idea_supports WHERE idea_id = $1 AND visitor_id = $2', [idea.id, visitor]) : null,
  ]);
  const decided = ['retenue', 'non_retenue', 'a_reformuler'].includes(idea.statut);
  const qualif = decided ? qualifs[0] : undefined;
  const step = etapeIndex(idea.statut);

  return (
    <Main>
      <div className="flex flex-col gap-gutter-sm">
        <Link href="/citoyen" className="font-label text-label-md text-light-primary hover:underline">← Retour aux idées</Link>
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-3xl">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {idea.reference} · {idea.quartier ?? 'Tivaouane'} · {idea.theme}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md">{idea.titre}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Proposée par {idea.auteur_nom} le {dateFr(idea.created_at)}
            </p>
          </div>
          <IdeaStatusBadge statut={idea.statut} />
        </div>
      </div>

      <ol className="grid grid-cols-2 md:grid-cols-4 gap-gutter-sm" aria-label="Avancement">
        {ETAPES.map((e, i) => {
          const done = i <= step;
          return (
            <li key={e.key} className={`rounded-md p-gutter-sm border ${done ? 'bg-success-container border-success-container text-on-success-container' : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'}`}>
              <span className="font-label text-label-md">{i + 1}. {e.label}</span>
              <span className="sr-only">{done ? ' (atteinte)' : ' (à venir)'}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="card flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md">Le besoin</h2>
              <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{idea.probleme}</p>
            </div>
            {idea.solution && (
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">La solution envisagée</h2>
                <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{idea.solution}</p>
              </div>
            )}
            {idea.besoins && (
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">Les besoins</h2>
                <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{idea.besoins}</p>
              </div>
            )}
          </section>

          {idea.reponse_texte && (
            <section className="bg-light-surface-container-low rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-lg text-light-primary">{idea.reponse_titre ?? 'Réponse motivée · Coordination ËLLËG'}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{idea.reponse_texte}</p>
              {idea.decided_at && <span className="font-mono text-mono-sm text-light-on-surface-variant">Décision du {dateFr(idea.decided_at)}</span>}
            </section>
          )}

          {qualif && (
            <section className="card flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">Grille de qualification publique</h2>
                <p className="field-hint">Chaque critère est noté de 0 (non) à 3 (tout à fait).</p>
              </div>
              <ul className="flex flex-col gap-gutter-sm">
                {CRITERES.map((c) => {
                  const v = Number(qualif.criteres[c.key] ?? 0);
                  return (
                    <li key={c.key} className="flex items-center justify-between gap-gutter-md">
                      <span className="font-body text-body-sm">{c.label}</span>
                      <span className="flex items-center gap-gutter-xs" aria-label={`${v} sur 3`}>
                        {[1, 2, 3].map((n) => (
                          <span key={n} className={`w-4 h-2 rounded-full ${n <= v ? 'bg-light-primary' : 'bg-light-surface-container'}`} />
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {qualif.avis && <p className="font-body text-body-sm text-light-on-surface-variant">Avis : {qualif.avis}</p>}
            </section>
          )}

          <section className="flex flex-col gap-gutter-md" id="commentaires">
            <h2 className="font-headline text-headline-md">{pluriel(comments.length, 'commentaire modéré', 'commentaires modérés')}</h2>
            {comments.map((c) => (
              <article key={c.id} className="card p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md">{c.auteur_nom} · <span className="font-mono text-mono-sm text-light-on-surface-variant">{dateFr(c.created_at)}</span></span>
                <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{c.contenu}</p>
              </article>
            ))}
            {idea.statut !== 'non_retenue' && (
              <div className="card">
                <h3 className="font-title text-title-md mb-gutter-sm">Ajouter un commentaire</h3>
                <ActionForm action={commenter} submitLabel="Publier mon commentaire" submitClassName="btn-primary self-start">
                  <input type="hidden" name="cible_type" value="idea" />
                  <input type="hidden" name="cible_id" value={idea.id} />
                  <Field label="Votre nom ou pseudonyme" htmlFor="auteur_nom">
                    <input id="auteur_nom" name="auteur_nom" required maxLength={80} className="input" />
                  </Field>
                  <Field label="Votre message" htmlFor="contenu">
                    <textarea id="contenu" name="contenu" required rows={3} maxLength={1200} className="input" />
                  </Field>
                  <label className="flex items-start gap-gutter-sm font-body text-body-sm">
                    <input type="checkbox" name="charte" required className="mt-1 rounded-sm border-light-outline text-light-primary" />
                    <span>Je respecte la <Link href="/charte" className="text-light-primary underline">charte de participation</Link>.</span>
                  </label>
                </ActionForm>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-gutter-md lg:sticky lg:top-28">
          <div className="panel flex flex-col gap-gutter-md">
            <div className="flex items-baseline gap-gutter-sm">
              <span className="font-headline text-headline-lg tabular-nums">{idea.soutiens}</span>
              <span className="font-body text-body-md text-light-on-surface-variant">{idea.soutiens > 1 ? 'habitants soutiennent cette idée' : 'habitant soutient cette idée'}</span>
            </div>
            {idea.statut === 'non_retenue' ? null : dejaSoutenu ? (
              <p className="font-label text-label-lg text-success flex items-center gap-gutter-xs"><Icon name="check_circle" /> Vous soutenez cette idée</p>
            ) : (
              <form action={soutenirIdee}>
                <input type="hidden" name="idea_id" value={idea.id} />
                <button type="submit" className="btn-secondary w-full">
                  <Icon name="volunteer_activism" />
                  Soutenir cette idée
                </button>
              </form>
            )}
            <p className="field-hint">Un soutien exprime un intérêt citoyen. Il ne vaut ni vote ni engagement municipal.</p>
          </div>
          <div className="card flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">Un problème avec cette idée ?</span>
            <Link href={`/signaler?type=idea&id=${idea.id}`} className="btn-ghost self-start">
              <Icon name="flag" />
              Signaler
            </Link>
          </div>
        </aside>
      </div>
    </Main>
  );
}
