'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { NAV } from '@/lib/nav';

function isCurrent(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}

export function SiteHeader() {
  const pathname = usePathname() ?? '/';
  const menu = useRef<HTMLDetailsElement>(null);

  // Referme le menu mobile après une navigation.
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant no-print">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-lg">
        <Link href="/" className="flex items-center gap-gutter-sm shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={40} height={40} className="w-10 h-10 rounded-md" />
          <span className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface leading-none">ËLLËG</span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">Tivaouane</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden xl:flex items-center gap-gutter-xs">
          {NAV.map(({ href, label }) => {
            const current = isCurrent(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? 'page' : undefined}
                className={
                  current
                    ? 'px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap'
                    : 'px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-state-change'
                }
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="hidden md:inline-flex px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
            FR · Wolof bientôt
          </span>
          <Link href="/mon-suivi" className="hidden sm:inline-flex btn-outline">
            Mon suivi
          </Link>
          <details ref={menu} className="xl:hidden group relative">
            <summary
              className="list-none [&::-webkit-details-marker]:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant text-light-primary cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <span className="inline-flex group-open:hidden" aria-hidden="true">
                <span className="material-symbols-outlined">menu</span>
              </span>
              <span className="hidden group-open:inline-flex" aria-hidden="true">
                <span className="material-symbols-outlined">close</span>
              </span>
            </summary>
            <nav
              aria-label="Navigation principale (mobile)"
              className="absolute right-0 mt-gutter-sm w-64 flex flex-col gap-gutter-xs p-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg z-40"
            >
              {[...NAV, { href: '/mon-suivi', label: 'Mon suivi' }].map(({ href, label }) => {
                const current = isCurrent(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={current ? 'page' : undefined}
                    className={`px-gutter-md py-gutter-sm rounded-md font-label text-label-lg ${
                      current ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
