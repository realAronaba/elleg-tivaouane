import Link from 'next/link';
import type { Metadata } from 'next';
import { can, requireUser, type Permission } from '@/lib/auth';
import { ROLES } from '@/lib/constants';
import { Icon } from '@/components/ui';
import { seDeconnecter } from '../actions';
import { AdminNav } from './AdminNav';

export const metadata: Metadata = { title: { default: 'Espace équipe', template: '%s · Espace équipe' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

const ITEMS: { href: string; label: string; icon: string; perm?: Permission }[] = [
  { href: '/admin', label: 'Tableau de bord', icon: 'dashboard' },
  { href: '/admin/moderation', label: 'Modération', icon: 'shield', perm: 'moderer' },
  { href: '/admin/idees', label: 'Idées citoyennes', icon: 'campaign', perm: 'qualifier' },
  { href: '/admin/reflexions', label: 'Cap sur Demain', icon: 'eco', perm: 'decider' },
  { href: '/admin/formations', label: 'Formations', icon: 'school', perm: 'formations' },
  { href: '/admin/inscriptions', label: 'Inscriptions', icon: 'how_to_reg', perm: 'formations' },
  { href: '/admin/services', label: 'Fiches services', icon: 'fact_check', perm: 'contenus' },
  { href: '/admin/opportunites', label: 'Opportunités', icon: 'work', perm: 'contenus' },
  { href: '/admin/annuaire', label: 'Annuaire', icon: 'storefront', perm: 'annuaire' },
  { href: '/admin/signalements', label: 'Signalements', icon: 'flag', perm: 'signalements' },
  { href: '/admin/indicateurs', label: 'Indicateurs', icon: 'monitoring', perm: 'indicateurs' },
  { href: '/admin/journal', label: 'Journal', icon: 'history', perm: 'utilisateurs' },
  { href: '/admin/utilisateurs', label: 'Comptes & rôles', icon: 'manage_accounts', perm: 'utilisateurs' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const items = ITEMS.filter((i) => !i.perm || can(user, i.perm));
  return (
    <div className="flex-1 flex flex-col lg:flex-row">
      <aside className="lg:w-64 shrink-0 bg-light-primary text-light-on-primary flex flex-col">
        <div className="p-gutter-lg flex items-center justify-between gap-gutter-sm">
          <Link href="/admin" className="flex items-center gap-gutter-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="" width={36} height={36} className="w-9 h-9 rounded-md bg-white" />
            <span className="flex flex-col leading-tight">
              <span className="font-headline text-title-md">ËLLËG</span>
              <span className="font-mono text-mono-sm text-light-inverse-primary">Espace équipe</span>
            </span>
          </Link>
          <Link href="/" className="font-label text-label-md text-light-inverse-primary hover:underline lg:hidden">Voir le site</Link>
        </div>
        <AdminNav items={items.map(({ href, label, icon }) => ({ href, label, icon }))} />
        <div className="mt-auto p-gutter-lg flex flex-col gap-gutter-sm border-t border-light-primary-container">
          <span className="font-label text-label-lg">{user.nom}</span>
          <span className="font-mono text-mono-sm text-light-inverse-primary">{ROLES[user.role]}</span>
          <div className="flex items-center gap-gutter-md">
            <Link href="/" className="font-label text-label-md text-light-inverse-primary hover:underline">Voir le site</Link>
            <form action={seDeconnecter}>
              <button type="submit" className="font-label text-label-md text-light-inverse-primary hover:underline inline-flex items-center gap-gutter-xs">
                <Icon name="logout" className="text-body-md" /> Déconnexion
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="flex-1 min-w-0 bg-light-surface">{children}</div>
    </div>
  );
}
