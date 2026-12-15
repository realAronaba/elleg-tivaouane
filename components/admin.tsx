import Link from 'next/link';
import { Badge } from '@/components/ui';

// Petits composants partagés par les écrans du back-office.

export function AdminPage({ title, intro, actions, ok, children }: { title: string; intro?: string; actions?: React.ReactNode; ok?: string; children: React.ReactNode }) {
  return (
    <main className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">{title}</h1>
          {intro && <p className="font-body text-body-md text-light-on-surface-variant max-w-3xl">{intro}</p>}
        </div>
        {actions}
      </div>
      {ok && (
        <div role="status" className="rounded-md p-gutter-md bg-info-container text-on-info-container font-body text-body-md">{ok}</div>
      )}
      {children}
    </main>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card p-0 overflow-x-auto">
      <table className="w-full text-left font-body text-body-sm">
        <thead className="bg-light-surface-container-low">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant">
          {empty ? (
            <tr>
              <td colSpan={head.length} className="px-gutter-md py-gutter-lg text-center text-light-on-surface-variant">Rien à afficher.</td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}

export const Td = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <td className={`px-gutter-md py-gutter-sm align-top ${className}`}>{children}</td>
);

export function Stat({ label, value, hint, href }: { label: string; value: React.ReactNode; hint?: string; href?: string }) {
  const body = (
    <>
      <span className="font-body text-body-sm text-light-on-surface-variant">{label}</span>
      <span className="font-headline text-headline-lg tabular-nums">{value}</span>
      {hint && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
    </>
  );
  return href ? (
    <Link href={href} className="card flex flex-col gap-gutter-xs hover:border-light-primary">{body}</Link>
  ) : (
    <div className="card flex flex-col gap-gutter-xs">{body}</div>
  );
}

export function ModerationBadge({ etat }: { etat: string }) {
  if (etat === 'publiee') return <Badge tone="success">Publiée</Badge>;
  if (etat === 'masquee') return <Badge tone="error">Masquée</Badge>;
  return <Badge tone="warning">En attente</Badge>;
}
