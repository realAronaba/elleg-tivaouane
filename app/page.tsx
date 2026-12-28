import Link from 'next/link';
import { FicheProCard } from '@/components/FicheProCard';
import { IdeaStatusBadge } from '@/components/status';
import { Icon, Main } from '@/components/ui';
import { HeroVision } from '@/components/HeroVision';
import { VisionGare } from '@/components/VisionGare';
import { OPP_TYPES, REFLECTION_THEME_COURT } from '@/lib/constants';
import { listAnnuaire } from '@/lib/data/annuaire';
import { listOpportunities, listReflections } from '@/lib/data/catalog';
import { listPublicIdeas } from '@/lib/data/ideas';
import { getQuartiers } from '@/lib/data/quartiers';
import { one } from '@/lib/db';
import { dateFr, joursRestants, pluriel } from '@/lib/format';

export const dynamic = 'force-dynamic';

const PORTES = [
  { href: '/academy', icon: 'school', pilier: 'Academy', titre: 'Je veux apprendre', texte: 'Suivre des microleçons pratiques : initiation numérique, CV et entrepreneuriat de base.', cta: 'Explorer les formations', accent: false },
  { href: '/services', icon: 'fact_check', pilier: 'Services', titre: 'Je cherche un service', texte: 'Trouver les étapes, pièces et contacts vérifiés pour une démarche locale en 3 clics.', cta: 'Consulter l’annuaire', accent: false },
  { href: '/citoyen', icon: 'campaign', pilier: 'Citoyen', titre: 'J’ai une idée', texte: 'Partager un besoin de quartier et suivre son statut transparent jusqu’à la réponse motivée.', cta: 'Déposer une proposition', accent: true },
  { href: '/opportunites', icon: 'work', pilier: 'Opportunités', titre: 'Je cherche une opportunité', texte: 'Accéder aux stages, emplois, événements et appels à projets vérifiés avec dates limites.', cta: 'Voir les annonces', accent: false },
  { href: '/cap-sur-demain', icon: 'eco', pilier: 'Cap sur Demain', titre: 'J’imagine Tivaouane demain', texte: 'Partager vos réflexions et propositions sur l’eau, la mobilité, le cadre de vie et le patrimoine.', cta: 'Participer aux réflexions', accent: false },
];

// Ce que devient une idée, de son dépôt à la réponse.
const ETAPES = [
  ['Vous la déposez', 'En ligne ou dans un relais de quartier, sans créer de compte.'],
  ['Nous la relisons', 'La modération vérifie la charte et les doublons.'],
  ['Le quartier réagit', 'Les voisins soutiennent, commentent et complètent.'],
  ['Vous avez une réponse', 'Retenue ou non, la décision d’ËLLËG est motivée et publique.'],
];

const delai = (jours: number) => (jours <= 0 ? 'Aujourd’hui' : jours === 1 ? 'Demain' : `Dans ${jours} jours`);

export default async function HomePage() {
  const [stats, idees, annonces, reflexions, pros, quartiers] = await Promise.all([
    one<{ idees: number; services: number; retenues: number }>(`
    SELECT
      (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee' AND reponse_texte IS NOT NULL) AS idees,
      (SELECT count(*)::int FROM services WHERE publiee) AS services,
      (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee' AND statut = 'retenue') AS retenues`),
    listPublicIdeas({ limite: 4 }),
    listOpportunities({ limite: 4 }),
    listReflections({ limite: 3 }),
    listAnnuaire({ verifies: true, limite: 3 }),
    getQuartiers(),
  ]);

  return (
    <>
    <HeroVision />
    <Main>
      <section id="plateforme" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center bg-light-primary text-light-on-primary rounded-xl p-gutter-lg md:p-gutter-xl">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Tivaouane · Phase pilote</span>
            <span className="font-mono text-mono-sm text-light-inverse-primary">Accès libre sans inscription</span>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-balance">Ensemble, construisons notre ville</h1>
            <p className="font-body text-body-lg max-w-prose text-pretty">
              Une ville qui écoute, des talents qui grandissent et des idées qui deviennent des actions. Trouvez une démarche vérifiée, formez-vous ou agissez dans votre quartier.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <form role="search" action="/recherche" className="flex items-center gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-md p-gutter-xs focus-within:border-light-secondary">
              <Icon name="search" className="shrink-0 text-light-on-surface-variant pl-gutter-sm" />
              <input
                type="search"
                name="q"
                required
                aria-label="Rechercher un service, une formation ou une idée"
                placeholder="Ex. : acte de naissance, formation CV, éclairage…"
                className="w-full border-0 bg-transparent text-body-md placeholder:text-light-on-surface-variant focus:ring-0"
              />
              <button type="submit" className="btn-secondary shrink-0">Rechercher</button>
            </form>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="font-body text-body-sm text-light-inverse-primary">Accès direct :</span>
              <Link href="/services?q=acte+de+naissance" className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container font-label text-label-md hover:underline">Acte de naissance</Link>
              <Link href="/academy/preparer-entretien-cv" className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container font-label text-label-md hover:underline">Formation CV</Link>
              <Link href="/opportunites?type=stage" className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container font-label text-label-md hover:underline">Stages</Link>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-primary-container">
            {[
              [stats?.idees ?? 0, 'Idées traitées avec réponse', false],
              [stats?.services ?? 0, 'Fiches services vérifiées', false],
              [stats?.retenues ?? 0, 'Idées retenues', true],
            ].map(([n, label, accent]) => (
              <div key={String(label)} className="flex flex-col gap-gutter-xs">
                <dd className={`font-headline text-headline-md tabular-nums ${accent ? 'text-light-secondary-container' : ''}`}>{n}</dd>
                <dt className="font-body text-body-sm text-light-inverse-primary order-last">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-5">
          <figure className="vision-carte">
            <div className="vision-carte__cadre">
              <VisionGare className="vision-carte__image vision-carte__image--video" />
            </div>
            <figcaption className="vision-carte__legende">
              <strong className="font-title text-title-md">La gare de Tivaouane demain</strong>
              <span className="font-body text-body-sm">Notre patrimoine, relancé et tourné vers l’avenir</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg">Que souhaitez-vous faire aujourd’hui ?</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">Choisissez une porte d’entrée selon votre besoin du moment.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {PORTES.map((p) => (
            <Link key={p.href} href={p.href} className="h-full card flex flex-col justify-between gap-gutter-md hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change">
              <div className="flex flex-col gap-gutter-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <span className={`inline-flex items-center justify-center w-10 h-10 rounded-md ${p.accent ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-surface-container-low text-light-primary'}`}>
                    <Icon name={p.icon} />
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">{p.pilier}</span>
                </header>
                <h3 className="font-title text-title-lg">{p.titre}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{p.texte}</p>
              </div>
              <span className="flex items-center gap-gutter-xs text-light-primary font-label text-label-lg">
                {p.cta} <Icon name="arrow_forward" className="text-title-md" />
              </span>
            </Link>
          ))}
          <Link href="/academy?connect=1" className="h-full rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md bg-light-surface-container-low border border-dashed border-light-outline hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-lowest text-light-primary"><Icon name="devices" /></span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">Tivaouane Connect</span>
              </header>
              <h3 className="font-title text-title-lg">Je veux maîtriser le numérique</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">Les formations digitales et d’inclusion numérique, regroupées en un seul endroit.</p>
            </div>
            <span className="flex items-center gap-gutter-xs text-light-primary font-label text-label-lg">Voir Tivaouane Connect <Icon name="arrow_forward" className="text-title-md" /></span>
          </Link>
        </div>
      </section>

      {idees.length > 0 && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg">Les habitants ont la parole</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">Chaque idée publiée affiche son statut et ses soutiens.</p>
            </div>
            <Link href="/citoyen" className="btn-outline self-start sm:self-auto shrink-0">Voir toutes les idées</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {idees.map((i) => (
              <Link key={i.id} href={`/citoyen/${i.reference}`} className="h-full card flex items-start justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
                <span className="flex flex-col items-start gap-gutter-sm">
                  <span className="eyebrow">{i.theme}{i.quartier && ` · ${i.quartier}`}</span>
                  <span className="font-title text-title-lg">{i.titre}</span>
                  <IdeaStatusBadge statut={i.statut} />
                </span>
                <span className="flex flex-col items-center shrink-0 rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm">
                  <strong className="font-headline text-headline-md tabular-nums text-light-primary">{i.soutiens}</strong>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{i.soutiens > 1 ? 'soutiens' : 'soutien'}</span>
                </span>
              </Link>
            ))}
          </div>
          <ol className="panel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {ETAPES.map(([t, texte], i) => (
              <li key={t} className="flex items-start gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary text-light-on-primary font-label text-label-md shrink-0" aria-hidden="true">{i + 1}</span>
                <span className="flex flex-col gap-gutter-xs">
                  <strong className="font-title text-title-md">{t}</strong>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{texte}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {annonces.length > 0 && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg">Opportunités à saisir</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">Les prochaines dates limites et les prochains événements.</p>
            </div>
            <Link href="/opportunites" className="btn-outline self-start sm:self-auto shrink-0">Toutes les annonces</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {annonces.map((o) => {
              const date = o.date_limite ?? o.date_evenement;
              return (
                <Link key={o.id} href={`/opportunites/${o.id}`} className="h-full card flex flex-col justify-between gap-gutter-lg hover:border-light-primary transition-colors duration-state-change">
                  <span className="flex flex-col gap-gutter-xs">
                    <span className="eyebrow">{OPP_TYPES[o.type].label}</span>
                    <span className="font-title text-title-lg">{o.titre}</span>
                  </span>
                  {date && (
                    <span className="flex flex-col pt-gutter-sm border-t border-light-outline-variant">
                      <strong className="font-headline text-headline-md text-light-secondary">{delai(joursRestants(date))}</strong>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{o.date_limite ? 'Date limite : ' : 'Le '}{dateFr(date)}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg">Parcours guidés de bout en bout</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">Des chemins simples qui relient nos cinq piliers sans jamais vous perdre.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <Link href="/citoyen" className="h-full card flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-xs">
              <span className="eyebrow">Citoyen → Cap sur Demain</span>
              <h3 className="font-title text-title-lg">Agir dans mon quartier</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">Décrire un besoin, en discuter avec les voisins, puis imaginer avec eux l’avenir du quartier.</p>
            </div>
            <span className="font-label text-label-lg text-light-primary">Démarrer ce parcours →</span>
          </Link>
          <Link href="/academy/preparer-entretien-cv" className="h-full card flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">Academy → Opportunités</span>
              <h3 className="font-title text-title-lg">Préparer mon avenir</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">Suivre une microleçon pratique avec quiz, puis candidater aux stages et offres locales vérifiées.</p>
            </div>
            <span className="font-label text-label-lg text-light-primary">Commencer une formation →</span>
          </Link>
        </div>
      </section>

      {pros.length > 0 && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg">Artisans et commerçants vérifiés</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">Des activités de Tivaouane contrôlées par un référent ËLLËG.</p>
            </div>
            <Link href="/services/annuaire" className="btn-outline self-start sm:self-auto shrink-0">Voir l’annuaire</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {pros.map((f) => <FicheProCard key={f.id} fiche={f} />)}
          </div>
        </section>
      )}

      {/* Cap sur Demain : carte claire du design Stitch */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/demain-grande-mosquee.jpg"
          alt="Illustration : demain, une avenue piétonne arborée de Tivaouane mène à la grande mosquée, avec ses trois minarets blancs, ses dômes dorés et ses dômes verts"
          loading="lazy"
          width={1600}
          height={1200}
          className="w-full aspect-[4/3] object-cover rounded-lg border border-light-outline-variant bg-light-surface-container"
        />
        <div className="flex flex-col items-start gap-gutter-lg">
          <h2 className="font-headline text-headline-lg text-balance">Et si Tivaouane, demain…</h2>
          {reflexions.length > 0 && (
            <ul className="w-full flex flex-col border-t border-light-outline-variant">
              {reflexions.map((r) => (
                <li key={r.id} className="border-b border-light-outline-variant">
                  <Link href={`/cap-sur-demain/${r.id}`} className="group flex flex-col gap-gutter-xs py-gutter-md">
                    <span className="font-title text-title-lg text-pretty group-hover:underline">{r.titre}</span>
                    <span className="font-body text-body-md text-light-on-surface-variant">{REFLECTION_THEME_COURT[r.theme] ?? r.theme}, {pluriel(r.nb_contributions, 'contribution')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/cap-sur-demain/partager" className="btn-secondary px-gutter-lg">
            <Icon name="edit_note" className="text-title-md" />
            Partager une réflexion
          </Link>
        </div>
      </section>

      {quartiers.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-lg">Que se passe-t-il chez vous ?</h2>
          <ul className="flex flex-wrap gap-gutter-sm">
            {quartiers.map((q) => (
              <li key={q.id}><Link href={`/citoyen?quartier=${q.id}`} className="chip px-gutter-lg py-gutter-sm text-label-lg">{q.nom}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel p-gutter-lg md:p-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {[
          ['verified_user', 'Sources et dates visibles', 'Chaque fiche de service et d’opportunité indique son origine, son contact et sa date de vérification.', '/services'],
          ['visibility', 'Statuts et motifs transparents', 'Les propositions citoyennes affichent leur avancement réel, y compris lorsqu’elles ne sont pas retenues.', '/charte#qualification'],
          ['storefront', 'Relais de quartier', 'Des points d’accueil humains accompagnent la participation hors ligne et la lecture assistée.', '/relais'],
        ].map(([icon, titre, texte, href]) => (
          <Link key={titre} href={href} className="flex items-start gap-gutter-md group">
            <Icon name={icon} className="text-light-primary shrink-0" />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md group-hover:underline">{titre}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">{texte}</p>
            </div>
          </Link>
        ))}
      </section>
    </Main>
    </>
  );
}
