'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV } from '@/lib/nav';

export function SiteFooter() {
  const pathname = usePathname() ?? '/';
  if (pathname.startsWith('/admin')) return null;
  return (
    <footer className="bg-pilier-nuit text-white mt-auto no-print">
      <div className="max-w-7xl mx-auto px-gutter-lg pt-section pb-gutter-xl lg:pt-20 flex flex-col gap-gutter-xl">
        <p className="font-display text-geant-sm text-balance">Ensemble, construisons <span className="text-pilier-citoyen">notre ville</span></p>
        <nav aria-label="Piliers" className="flex flex-wrap gap-x-gutter-xl gap-y-gutter-sm">
          {NAV.filter((l) => l.href !== '/').map(({ href, label }) => (
            <Link key={href} href={href} className="font-headline text-headline-md hover:underline">{label}</Link>
          ))}
        </nav>
        <p className="font-body text-body-md text-light-inverse-primary max-w-2xl pt-gutter-lg border-t border-light-primary-container">
          ËLLËG Tivaouane est une plateforme participative indépendante en phase pilote. Elle ne remplace ni la municipalité ni les procédures officielles.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <Link href="/charte" className="font-label text-label-lg text-white hover:underline">Charte de participation</Link>
          <Link href="/relais" className="font-label text-label-lg text-white hover:underline">Relais de quartier</Link>
          <Link href="/donnees" className="font-label text-label-lg text-white hover:underline">Données &amp; CDP</Link>
          <Link href="/admin" className="font-label text-label-lg text-light-inverse-primary hover:underline">Espace équipe</Link>
        </div>
      </div>
    </footer>
  );
}
