import Link from 'next/link';
import { FicheProCard } from '@/components/FicheProCard';
import { HeroVision } from '@/components/HeroVision';
import { PILIERS, type Pilier } from '@/components/Pilier';
import { IdeaStatusBadge } from '@/components/status';
import { Icon } from '@/components/ui';
import { VisionGare } from '@/components/VisionGare';
import { OPP_TYPES, REFLECTION_THEME_COURT } from '@/lib/constants';
import { countAnnuaire, listAnnuaire } from '@/lib/data/annuaire';
import { countActiveOpportunities, listOpportunities, listReflections } from '@/lib/data/catalog';
import { listPublicIdeas } from '@/lib/data/ideas';
import { getQuartiers } from '@/lib/data/quartiers';
import { one } from '@/lib/db';
import { dateFr, joursRestants, pluriel } from '@/lib/format';

export const dynamic = 'force-dynamic';

const CADRE = 'max-w-7xl w-full mx-auto px-gutter-lg';

function Porte({ pilier, href, titre, texte, compte, className }: { pilier: Pilier; href: string; titre: string; texte: string; compte: string; className: string }) {
  const p = PILIERS[pilier];
  return (
    <Link href={href} className={`porte arrive group relative isolate overflow-hidden rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-xl min-h-64 ${p.fond} ${className}`}>
      <span className="porte__icone absolute -z-10 -right-5 -bottom-8 opacity-20" aria-hidden="true">
        <Icon name={p.icon} className="!text-[190px]" />
      </span>
      <div className="flex flex-col gap-gutter-sm">
        <h3 className="font-display text-display-md-mobile md:text-display-md text-balance">{titre}</h3>
        <p className="font-body text-body-lg max-w-sm text-pretty">{texte}</p>
      </div>
      <span className="flex items-center gap-gutter-sm font-label text-title-md">
        {compte} <span className="porte__fleche inline-flex"><Icon name="arrow_forward" /></span>
      </span>
    </Link>
  );
}

const delai = (jours: number) => (jours <= 0 ? 'Aujourd’hui' : jours === 1 ? 'Demain' : `Dans ${jours} jours`);

export default async function HomePage() {
  const [stats, idees, annonces, nbAnnonces, reflexions, pros, nbPros, quartiers] = await Promise.all([
    one<{ idees: number; reponses: number; services: number; formations: number; reflexions: number }>(`
      SELECT
        (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee') AS idees,
        (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee' AND reponse_texte IS NOT NULL) AS reponses,
        (SELECT count(*)::int FROM services WHERE publiee) AS services,
        (SELECT count(*)::int FROM formations WHERE publiee) AS formations,
        (SELECT count(*)::int FROM reflections WHERE moderation = 'publiee') AS reflexions`),
    listPublicIdeas({ limite: 4 }),
    listOpportunities({ limite: 4 }),
    countActiveOpportunities(),
    listReflections({ limite: 3 }),
    listAnnuaire({ verifies: true, limite: 3 }),
    countAnnuaire(),
    getQuartiers(),
  ]);
  const n = stats ?? { idees: 0, reponses: 0, services: 0, formations: 0, reflexions: 0 };

  return (
    <main className="flex-1 flex flex-col">
      <HeroVision />

      {/* Recherche et gare de demain */}
      <section id="plateforme" className="scroll-mt-16 bg-light-primary text-light-on-primary">
        <div className={`${CADRE} py-section lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-section items-center`}>
          <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
            <h2 className="font-display text-titre-section text-balance">De quoi avez-vous besoin aujourd’hui ?</h2>
            <div className="flex flex-col gap-gutter-md">
              <form role="search" action="/recherche" className="flex items-center gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded-full p-gutter-sm focus-within:ring-4 focus-within:ring-pilier-citoyen">
                <span className="hidden sm:inline-flex"><Icon name="search" className="text-light-on-surface-variant pl-gutter-sm text-headline-md" /></span>
                <input
                  type="search"
                  name="q"
                  required
                  aria-label="Rechercher un service, une formation ou une idée"
                  placeholder="Acte de naissance, CV, éclairage…"
                  className="min-w-0 flex-1 text-ellipsis border-0 bg-transparent text-body-lg placeholder:text-light-on-surface-variant focus:ring-0"
                />
                <button type="submit" className="btn-grand bg-pilier-citoyen text-pilier-encre px-gutter-md sm:px-gutter-lg py-gutter-sm">Rechercher</button>
              </form>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {[
                  ['/services?q=acte+de+naissance', 'Acte de naissance'],
                  ['/academy/preparer-entretien-cv', 'Formation CV'],
                  ['/opportunites?type=stage', 'Stages'],
                  ['/services/annuaire', 'Artisans'],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="px-gutter-md py-gutter-sm rounded-full border border-light-inverse-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change">{label}</Link>
                ))}
              </div>
            </div>
            <p className="font-body text-body-lg text-light-inverse-primary">Accès libre, sans inscription. ËLLËG est en phase pilote à Tivaouane.</p>
          </div>
          <div className="lg:col-span-5">
            <figure className="vision-carte">
              <div className="vision-carte__cadre">
                <VisionGare className="vision-carte__image vision-carte__image--video" />
              </div>
              <figcaption className="vision-carte__legende">
                <strong className="font-title text-title-lg">La gare de Tivaouane demain</strong>
                <span className="font-body text-body-md">Notre patrimoine, relancé et tourné vers l’avenir</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Les cinq portes d'entrée */}
      <section className={`${CADRE} py-section lg:py-24 flex flex-col gap-gutter-xl`}>
        <h2 className="font-display text-titre-section text-balance arrive">Cinq portes, une seule ville</h2>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-gutter-md">
          <Porte pilier="citoyen" href="/citoyen" titre="J’ai une idée" texte="Partagez un besoin de votre quartier et suivez-le jusqu’à la réponse motivée." compte={pluriel(n.idees, 'idée publiée', 'idées publiées')} className="md:col-span-3 lg:min-h-80" />
          <Porte pilier="academy" href="/academy" titre="Je veux apprendre" texte="Des microleçons pratiques avec quiz et attestation : numérique, CV, petite activité." compte={pluriel(n.formations, 'formation disponible', 'formations disponibles')} className="md:col-span-3 lg:min-h-80" />
          <Porte pilier="services" href="/services" titre="Je cherche un service" texte="Les étapes, les pièces et le bon guichet pour chaque démarche." compte={pluriel(n.services, 'démarche expliquée', 'démarches expliquées')} className="md:col-span-2" />
          <Porte pilier="opportunites" href="/opportunites" titre="Je cherche une opportunité" texte="Stages, emplois, événements et appels à projets avec date limite." compte={pluriel(nbAnnonces.total, 'annonce active', 'annonces actives')} className="md:col-span-2" />
          <Porte pilier="cap" href="/cap-sur-demain" titre="J’imagine demain" texte="Eau, mobilité, cadre de vie, patrimoine : débattons du Tivaouane de demain." compte={pluriel(n.reflexions, 'réflexion publiée', 'réflexions publiées')} className="md:col-span-2" />
        </div>
        <Link href="/academy?connect=1" className="arrive group flex flex-wrap items-center justify-between gap-gutter-md rounded-xl border-2 border-light-primary text-light-primary p-gutter-lg hover:bg-light-primary hover:text-white transition-colors duration-surface-enter">
          <span className="flex items-center gap-gutter-md">
            <Icon name="devices" className="shrink-0 text-display-md-mobile" />
            <span className="flex flex-col">
              <strong className="font-title text-title-lg">Pas à l’aise avec le numérique ?</strong>
              <span className="font-body text-body-lg">Tivaouane Connect regroupe les formations pour débuter.</span>
            </span>
          </span>
          <span className="flex items-center gap-gutter-sm font-label text-title-md">Commencer <Icon name="arrow_forward" /></span>
        </Link>
      </section>

      {/* Idées : ce que proposent les habitants, puis ce que devient une idée */}
      {idees.length > 0 && (
        <section className="bg-light-surface-container-low">
          <div className={`${CADRE} py-section lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-section`}>
            <div className="lg:col-span-4 flex flex-col items-start gap-gutter-lg lg:sticky lg:top-28 self-start">
              <h2 className="font-display text-titre-section text-balance">Les habitants ont la parole</h2>
              <p className="font-body text-body-xl text-light-on-surface-variant">
                Chaque idée reçoit un statut public. {n.reponses > 0 && `${pluriel(n.reponses, 'idée a déjà reçu', 'idées ont déjà reçu')} une réponse motivée.`}
              </p>
              <Link href="/citoyen/deposer" className="btn-grand bg-light-primary text-white">Déposer la mienne</Link>
            </div>
            <ul className="lg:col-span-8 flex flex-col border-t-2 border-light-on-surface">
              {idees.map((i) => (
                <li key={i.id} className="arrive border-b border-light-outline">
                  <Link href={`/citoyen/${i.reference}`} className="group grid grid-cols-[5rem_1fr] md:grid-cols-[8rem_1fr] gap-gutter-md py-gutter-lg items-center">
                    <span className="flex flex-col">
                      <strong className="font-display text-titre-section tabular-nums text-light-secondary">{i.soutiens}</strong>
                      <span className="font-body text-body-md text-light-on-surface-variant">{i.soutiens > 1 ? 'soutiens' : 'soutien'}</span>
                    </span>
                    <span className="flex flex-col items-start gap-gutter-sm">
                      <span className="font-headline text-headline-md md:text-headline-lg text-pretty group-hover:underline decoration-2 underline-offset-4">{i.titre}</span>
                      <span className="flex flex-wrap items-center gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                        <IdeaStatusBadge statut={i.statut} /> {i.theme}{i.quartier && `, ${i.quartier}`}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
              <li className="pt-gutter-lg">
                <Link href="/citoyen" className="inline-flex items-center gap-gutter-sm font-label text-title-md text-light-primary hover:underline">Voir toutes les idées <Icon name="arrow_forward" /></Link>
              </li>
            </ul>
          </div>
        </section>
      )}

      <section className="bg-pilier-citoyen text-pilier-encre">
        <div className={`${CADRE} py-section lg:py-24 flex flex-col gap-section`}>
          <h2 className="font-display text-titre-section text-balance max-w-3xl arrive">Votre idée ne finit pas dans un tiroir</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
            {[
              ['Vous la déposez', 'En ligne ou dans un relais de quartier, sans créer de compte.'],
              ['Nous la relisons', 'La modération vérifie la charte et les doublons avant publication.'],
              ['Le quartier réagit', 'Les voisins soutiennent, commentent et complètent.'],
              ['Vous avez une réponse', 'Retenue ou non, la décision d’ËLLËG est motivée et publique.'],
            ].map(([titre, texte], i) => (
              <li key={titre} className="arrive flex flex-col gap-gutter-sm border-t-4 border-pilier-encre pt-gutter-md">
                <span className="font-display text-geant-sm tabular-nums" aria-hidden="true">{i + 1}</span>
                <h3 className="font-headline text-headline-md">{titre}</h3>
                <p className="font-body text-body-lg">{texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Opportunités : les prochaines dates */}
      {annonces.length > 0 && (
        <section className="bg-pilier-opportunites text-white">
          <div className={`${CADRE} py-section lg:py-24 flex flex-col gap-gutter-xl`}>
            <div className="flex flex-wrap items-end justify-between gap-gutter-lg">
              <h2 className="font-display text-titre-section text-balance">À saisir avant qu’il ne soit trop tard</h2>
              <Link href="/opportunites" className="btn-grand bg-white text-pilier-opportunites">Toutes les annonces</Link>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {annonces.map((o) => {
                const date = o.date_limite ?? o.date_evenement;
                return (
                  <li key={o.id} className="arrive flex">
                    <Link href={`/opportunites/${o.id}`} className="group flex-1 flex flex-col justify-between gap-gutter-xl rounded-xl border-2 border-white/50 p-gutter-lg hover:bg-white hover:text-pilier-opportunites hover:border-white transition-colors duration-surface-enter">
                      <span className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-lg">{OPP_TYPES[o.type].label}</span>
                        <span className="font-headline text-headline-md text-pretty">{o.titre}</span>
                      </span>
                      {date && (
                        <span className="flex flex-col">
                          <strong className="font-display text-display-md">{delai(joursRestants(date))}</strong>
                          <span className="font-body text-body-lg">{o.date_limite ? 'Date limite : ' : 'Le '}{dateFr(date)}</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Artisans et commerçants vérifiés */}
      {pros.length > 0 && (
        <section className={`${CADRE} py-section lg:py-24 flex flex-col gap-gutter-xl`}>
          <div className="flex flex-wrap items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-display text-titre-section text-balance">Ils font vivre la ville</h2>
              <p className="font-body text-body-xl text-light-on-surface-variant">
                {pluriel(nbPros.publiees, 'activité locale', 'activités locales')} dans l’annuaire, dont {pluriel(nbPros.verifiees, 'vérifiée', 'vérifiées')} par un référent.
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              <Link href="/services/annuaire/inscrire" className="btn-grand bg-pilier-services text-white">Inscrire mon activité</Link>
              <Link href="/services/annuaire" className="btn-grand border-2 border-pilier-services text-pilier-services">Voir l’annuaire</Link>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {pros.map((f) => <div key={f.id} className="arrive grid"><FicheProCard fiche={f} /></div>)}
          </div>
        </section>
      )}

      {/* Cap sur Demain */}
      <section className="bg-light-inverse-primary text-pilier-nuit">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/demain-grande-mosquee.jpg" alt="Illustration : demain, une avenue piétonne arborée de Tivaouane mène à la grande mosquée, avec ses trois minarets blancs, ses dômes dorés et ses dômes verts" loading="lazy" width={1600} height={1200} className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:max-h-[820px] object-cover" />
          <div className="px-gutter-lg py-section lg:p-20 flex flex-col items-start justify-center gap-gutter-xl max-w-2xl">
            <h2 className="font-display text-titre-section text-balance">Et si Tivaouane, demain…</h2>
            {reflexions.length > 0 && (
              <ul className="w-full flex flex-col border-t-2 border-pilier-nuit">
                {reflexions.map((r) => (
                  <li key={r.id} className="border-b border-pilier-nuit/40">
                    <Link href={`/cap-sur-demain/${r.id}`} className="group flex flex-col gap-gutter-xs py-gutter-md">
                      <span className="font-headline text-headline-md text-pretty group-hover:underline decoration-2 underline-offset-4">{r.titre}</span>
                      <span className="font-body text-body-lg">{REFLECTION_THEME_COURT[r.theme] ?? r.theme}, {pluriel(r.nb_contributions, 'contribution')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/cap-sur-demain/partager" className="btn-grand bg-pilier-nuit text-white">Partager une réflexion</Link>
          </div>
        </div>
      </section>

      {/* Quartiers */}
      {quartiers.length > 0 && (
        <section className={`${CADRE} py-section lg:py-24 flex flex-col gap-gutter-xl`}>
          <h2 className="font-display text-titre-section">Que se passe-t-il chez vous ?</h2>
          <ul className="flex flex-wrap gap-gutter-sm md:gap-gutter-md">
            {quartiers.map((q) => (
              <li key={q.id} className="arrive">
                <Link href={`/citoyen?quartier=${q.id}`} className="inline-flex rounded-full border-2 border-light-primary text-light-primary px-gutter-lg py-gutter-sm md:px-gutter-xl md:py-gutter-md font-display text-headline-md md:text-headline-lg hover:bg-light-primary hover:text-white transition-colors duration-state-change">{q.nom}</Link>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl pt-gutter-xl border-t border-light-outline-variant">
            {[
              ['storefront', 'Un relais près de chez vous', 'Des personnes vous aident à participer, même sans smartphone.', '/relais'],
              ['verified_user', 'Des informations datées', 'Chaque fiche indique sa source, son contact et sa date de vérification.', '/services'],
              ['visibility', 'Des décisions expliquées', 'Les critères de choix et les motifs de refus sont publics.', '/charte#qualification'],
            ].map(([icon, titre, texte, href]) => (
              <Link key={titre} href={href} className="flex items-start gap-gutter-md group">
                <Icon name={icon} className="text-light-primary shrink-0 text-headline-lg" />
                <span className="flex flex-col gap-gutter-xs">
                  <strong className="font-title text-title-lg group-hover:underline">{titre}</strong>
                  <span className="font-body text-body-lg text-light-on-surface-variant">{texte}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
