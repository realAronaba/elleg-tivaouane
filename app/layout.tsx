import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: { default: 'ËLLËG Tivaouane — Ensemble, construisons notre ville', template: '%s — ËLLËG Tivaouane' },
  description: 'Ensemble, construisons notre ville. Une ville qui écoute, des talents qui grandissent et des idées qui deviennent des actions.',
  icons: { icon: '/favicon.png', apple: '/icon-192.png' },
  manifest: '/manifest.webmanifest',
  openGraph: { siteName: 'ËLLËG Tivaouane', images: ['/logo-512.jpg'], locale: 'fr_SN' },
};

export const viewport: Viewport = { themeColor: '#004352', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn-primary">
          Aller au contenu
        </a>
        <div className="min-h-screen flex flex-col">
          <SiteHeader />
          <div id="contenu" className="flex-1 flex flex-col">{children}</div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
