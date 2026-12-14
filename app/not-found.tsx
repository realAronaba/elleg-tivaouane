import Link from 'next/link';
import { Main } from '@/components/ui';

export default function NotFound() {
  return (
    <Main narrow>
      <section className="panel flex flex-col gap-gutter-md items-start">
        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Erreur 404</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">Page introuvable</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">Cette page n’existe pas ou a été déplacée.</p>
        <Link href="/" className="btn-primary">Retour à l’accueil</Link>
      </section>
    </Main>
  );
}
