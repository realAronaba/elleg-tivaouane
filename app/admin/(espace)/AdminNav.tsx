'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AdminNav({ items }: { items: { href: string; label: string; icon: string }[] }) {
  const pathname = usePathname() ?? '/admin';
  return (
    <nav aria-label="Back-office" className="px-gutter-sm pb-gutter-md flex lg:flex-col gap-gutter-xs overflow-x-auto">
      {items.map((i) => {
        const active = i.href === '/admin' ? pathname === '/admin' : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md font-label text-label-lg whitespace-nowrap ${
              active ? 'bg-light-surface-container-lowest text-light-primary' : 'text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">{i.icon}</span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
