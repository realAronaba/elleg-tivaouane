'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SiteFooter() {
  const pathname = usePathname() ?? '/';
  if (pathname.startsWith('/admin')) return null;
  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto no-print">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-light-on-surface-variant max-w-2xl">
          <strong className="block font-title text-title-md text-light-primary">Ensemble, construisons notre ville !</strong>
          ËLLËG Tivaouane 2035+ est une plateforme participative indépendante en phase pilote. Elle ne remplace ni la municipalité ni les procédures officielles.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <Link href="/charte" className="font-label text-label-md text-light-primary hover:underline">Charte de participation</Link>
          <Link href="/relais" className="font-label text-label-md text-light-primary hover:underline">Relais de quartier</Link>
          <Link href="/donnees" className="font-label text-label-md text-light-primary hover:underline">Données &amp; CDP</Link>
          <Link href="/admin" className="font-label text-label-md text-light-on-surface-variant hover:underline">Espace équipe</Link>
        </div>
      </div>
    </footer>
  );
}
