import { Icon } from './ui';

/**
 * Identité visuelle des cinq piliers. Les couleurs viennent du survol 3D de la grande mosquée :
 * dômes dorés, dômes verts, esplanade rouge, ciel. La même couleur sert à la porte d'entrée de
 * l'accueil et au bandeau de la page, pour que l'on sache toujours où l'on est.
 */
export const PILIERS = {
  citoyen: { fond: 'bg-pilier-citoyen text-pilier-encre', discret: 'text-pilier-encre', bouton: 'bg-pilier-encre text-white', icon: 'campaign' },
  academy: { fond: 'bg-light-primary text-white', discret: 'text-light-inverse-primary', bouton: 'bg-pilier-citoyen text-pilier-encre', icon: 'school' },
  services: { fond: 'bg-pilier-services text-white', discret: 'text-white', bouton: 'bg-white text-pilier-services', icon: 'fact_check' },
  opportunites: { fond: 'bg-pilier-opportunites text-white', discret: 'text-white', bouton: 'bg-white text-pilier-opportunites', icon: 'work' },
  cap: { fond: 'bg-light-inverse-primary text-pilier-nuit', discret: 'text-pilier-nuit', bouton: 'bg-pilier-nuit text-white', icon: 'eco' },
} as const;
export type Pilier = keyof typeof PILIERS;

/** Bandeau de tête des pages de pilier. */
export function EntetePilier({ pilier, eyebrow, title, intro, children }: {
  pilier: Pilier;
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  children?: React.ReactNode;
}) {
  const p = PILIERS[pilier];
  return (
    <section className={`relative isolate overflow-hidden rounded-xl p-gutter-lg md:p-section ${p.fond}`}>
      <span className="absolute -z-10 -right-6 -bottom-10 opacity-15 hidden md:block" aria-hidden="true">
        <Icon name={p.icon} className="!text-[280px]" />
      </span>
      <div className="flex flex-col items-start gap-gutter-md max-w-3xl">
        <span className={`font-mono text-mono-sm ${p.discret}`}>{eyebrow}</span>
        <h1 className="font-display text-geant-sm text-balance">{title}</h1>
        <p className="font-body text-body-xl max-w-prose text-pretty">{intro}</p>
        {children && <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">{children}</div>}
      </div>
    </section>
  );
}
