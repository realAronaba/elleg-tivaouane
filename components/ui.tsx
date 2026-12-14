import Link from 'next/link';

type Tone = 'success' | 'warning' | 'info' | 'error' | 'neutral';

const TONES: Record<Tone, string> = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  info: 'bg-info-container text-on-info-container',
  error: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
};

export function Badge({ tone, icon, children }: { tone: Tone; icon?: string; children: React.ReactNode }) {
  return (
    <span role="status" className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full shrink-0 ${TONES[tone]}`}>
      {icon && <span className="material-symbols-outlined text-body-sm" aria-hidden="true">{icon}</span>}
      <span className="font-label text-label-md">{children}</span>
    </span>
  );
}

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <span className={`material-symbols-outlined ${className}`} aria-hidden="true">{name}</span>;
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
      <div className="flex flex-col gap-gutter-xs max-w-2xl">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">{title}</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">{intro}</p>
      </div>
      {children}
    </section>
  );
}

export function Main({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return (
    <main className={`flex-1 ${narrow ? 'max-w-3xl' : 'max-w-7xl'} w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl`}>
      {children}
    </main>
  );
}

export function Chips({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-gutter-sm">
      {items.map((it) => (
        <Link key={it.href} href={it.href} scroll={false} aria-current={it.active ? 'true' : undefined} className={it.active ? 'chip-active' : 'chip'}>
          {it.label}
        </Link>
      ))}
    </div>
  );
}

export function Notice({ tone = 'info', title, children }: { tone?: Tone; title?: string; children: React.ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-md p-gutter-md flex flex-col gap-gutter-xs ${TONES[tone]}`}>
      {title && <strong className="font-label text-label-lg">{title}</strong>}
      <div className="font-body text-body-md">{children}</div>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel text-center font-body text-body-md text-light-on-surface-variant">{children}</div>
  );
}

export function Bridge({ eyebrow, title, text, href, cta, tone = 'primary' }: { eyebrow: string; title: string; text: string; href: string; cta: string; tone?: 'primary' | 'secondary' }) {
  return (
    <section className="panel flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs">
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="font-title text-title-lg text-light-on-surface">{title}</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">{text}</p>
      </div>
      <Link href={href} className={tone === 'primary' ? 'btn-primary shrink-0' : 'btn-secondary shrink-0'}>
        {cta}
        <Icon name="arrow_forward" className="text-title-md" />
      </Link>
    </section>
  );
}

export function Field({ label, hint, htmlFor, error, children }: { label: string; hint?: string; htmlFor: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {hint && <p id={`${htmlFor}-hint`} className="field-hint">{hint}</p>}
      {children}
      {error && <p className="font-body text-body-sm text-light-error">{error}</p>}
    </div>
  );
}
