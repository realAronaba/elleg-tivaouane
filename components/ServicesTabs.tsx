import Link from 'next/link';

// Onglets de l'espace Services : démarches administratives ou annuaire de l'économie locale.
export function ServicesTabs({ actif }: { actif: 'demarches' | 'annuaire' }) {
  const tabs = [
    { key: 'demarches', href: '/services', label: 'Démarches pratiques', icon: 'fact_check' },
    { key: 'annuaire', href: '/services/annuaire', label: 'Artisans & commerçants', icon: 'storefront' },
  ] as const;
  return (
    <nav aria-label="Rubriques Services" className="flex flex-wrap gap-gutter-sm">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={actif === t.key ? 'page' : undefined}
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md font-label text-label-lg border ${
            actif === t.key
              ? 'bg-light-primary text-light-on-primary border-light-primary'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">{t.icon}</span>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
