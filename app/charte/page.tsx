import type { Metadata } from 'next';
import { Main } from '@/components/ui';
import { CRITERES } from '@/lib/constants';

export const metadata: Metadata = { title: 'Charte de participation' };

const REGLES = [
  ['Respect', 'Pas d’insulte, de moquerie, de propos discriminants ou de mise en cause personnelle. On critique les idées, pas les personnes.'],
  ['Utilité locale', 'Les contributions portent sur Tivaouane et ses quartiers : besoins concrets, solutions, retours d’expérience.'],
  ['Vérité', 'Pas de fausse information. Citez vos sources quand vous avancez un chiffre ou un fait.'],
  ['Vie privée', 'Ne publiez pas le nom, le numéro ou la photo d’une autre personne sans son accord. Les mineurs ne sont jamais identifiables.'],
  ['Hors commerce et hors politique partisane', 'Pas de publicité, de vente ni de campagne électorale.'],
  ['Pas de fausse promesse', 'Un soutien ou une proposition ne vaut pas décision officielle ni engagement municipal.'],
];

export default function ChartePage() {
  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <span className="eyebrow">Gouvernance</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Charte de participation</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          ËLLËG est un espace citoyen ouvert. Pour qu’il reste utile et bienveillant, chaque participant s’engage à respecter ces règles.
        </p>
      </div>

      <section className="flex flex-col gap-gutter-md">
        {REGLES.map(([titre, texte], i) => (
          <div key={titre} className="card flex gap-gutter-md">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shrink-0">{i + 1}</span>
            <div>
              <h2 className="font-title text-title-md">{titre}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{texte}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="panel flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">Modération</h2>
        <p className="font-body text-body-md">
          Toutes les idées, réflexions, commentaires et contributions sont relus avant publication. Un contenu peut être masqué s’il ne respecte pas la charte : le motif est toujours indiqué. Chacun peut signaler un contenu avec le bouton « Signaler », et contester une décision de modération en écrivant à l’équipe d’animation ou en passant à un relais de quartier.
        </p>
      </section>

      <section id="qualification" className="flex flex-col gap-gutter-md scroll-mt-28">
        <h2 className="font-headline text-headline-md">Grille de qualification des idées</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Chaque idée publiée est examinée par l’équipe d’animation et des référents thématiques selon ces huit critères publics, notés de 0 à 3. Toute idée non retenue ou à reformuler reçoit un motif explicite.
        </p>
        <ol className="card flex flex-col divide-y divide-light-outline-variant">
          {CRITERES.map((c, i) => (
            <li key={c.key} className="py-gutter-sm flex gap-gutter-sm font-body text-body-md">
              <span className="font-mono text-mono-sm text-light-primary w-6">{i + 1}.</span> {c.label}
            </li>
          ))}
        </ol>
      </section>
    </Main>
  );
}
