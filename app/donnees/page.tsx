import type { Metadata } from 'next';
import { Main } from '@/components/ui';

export const metadata: Metadata = { title: 'Données personnelles & CDP' };

const SECTIONS: [string, string][] = [
  ['Ce que nous collectons', 'Le strict nécessaire : le nom ou pseudonyme que vous choisissez d’afficher, et, seulement si vous le donnez, un téléphone ou un e-mail pour vous recontacter. Pour les formations : votre progression, vos réponses au quiz et vos auto-évaluations.'],
  ['Ce qui est public', 'Votre nom ou pseudonyme, le contenu de vos idées, réflexions et commentaires après modération. Vos coordonnées ne sont jamais publiées.'],
  ['Pourquoi', 'Pour suivre vos contributions et formations, vous répondre, et produire des indicateurs agrégés et anonymes (par quartier, par thème). Aucune donnée n’est vendue ni utilisée pour de la publicité.'],
  ['Sans compte', 'Vous pouvez tout consulter sans compte. Un identifiant anonyme est gardé dans un cookie technique pour éviter les soutiens en double et retrouver votre progression sur cet appareil.'],
  ['Durée de conservation', 'Les coordonnées sont supprimées au plus tard 24 mois après votre dernière participation. Les contributions publiées restent visibles pour garder la mémoire des débats, sauf demande de retrait.'],
  ['Mineurs et images', 'Les mineurs ne doivent jamais être identifiables. Aucune photo de personne n’est publiée sans consentement explicite, et autorisation parentale pour les mineurs.'],
  ['Vos droits', 'Vous pouvez demander l’accès, la rectification ou la suppression de vos données à l’équipe ËLLËG ou dans un relais de quartier, conformément à la loi sénégalaise sur la protection des données personnelles. Vous pouvez aussi saisir la Commission de protection des données personnelles (CDP).'],
];

export default function DonneesPage() {
  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <span className="eyebrow">Confidentialité</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Données personnelles &amp; CDP</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">Minimiser, informer clairement, demander votre accord : voici comment ËLLËG traite vos données.</p>
      </div>
      <section className="flex flex-col gap-gutter-md">
        {SECTIONS.map(([titre, texte]) => (
          <div key={titre} className="card">
            <h2 className="font-title text-title-lg">{titre}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{texte}</p>
          </div>
        ))}
      </section>
    </Main>
  );
}
