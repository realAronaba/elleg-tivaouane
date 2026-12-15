import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BadgeVerifie, ContactPro } from '@/components/FicheProCard';
import { Icon, Main } from '@/components/ui';
import { ANNUAIRE_CATEGORIES } from '@/lib/constants';
import { getFichePro } from '@/lib/data/annuaire';
import { dateFr } from '@/lib/format';
import { entier } from '@/lib/valeurs';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

async function fichePublique(idTxt: string) {
  const id = entier(idTxt);
  if (!Number.isInteger(id) || id <= 0) return null;
  const f = await getFichePro(id);
  return f && f.moderation === 'publiee' ? f : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const f = await fichePublique((await params).id);
  return f ? { title: `${f.nom} · ${f.metier}`, description: f.description.slice(0, 160) } : { title: 'Fiche introuvable' };
}

export default async function FicheProPage({ params }: { params: Params }) {
  const f = await fichePublique((await params).id);
  if (!f) notFound();
  const cat = ANNUAIRE_CATEGORIES[f.categorie as keyof typeof ANNUAIRE_CATEGORIES] ?? f.categorie;

  return (
    <Main narrow>
      <Link href="/services/annuaire" className="font-label text-label-md text-light-primary hover:underline">← Retour à l’annuaire</Link>
      <article className="card p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="eyebrow">{cat} · {f.reference}</span>
            <BadgeVerifie fiche={f} />
          </div>
          <h1 className="font-headline text-headline-lg">{f.nom}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant flex flex-wrap items-center gap-gutter-xs">
            <Icon name="handyman" className="text-light-primary" /> {f.metier}
            <span aria-hidden="true">·</span>
            <Icon name="person" className="text-light-primary" /> {f.responsable}
          </p>
        </header>

        {f.photos.length > 0 && (
          <div className={`grid gap-gutter-sm ${f.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3'}`}>
            {f.photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                src={`/services/annuaire/photo/${p}`}
                alt={`${f.nom} : photo ${i + 1}`}
                className={`w-full object-cover rounded-md border border-light-outline-variant ${f.photos.length === 1 ? 'max-h-96' : 'aspect-square'}`}
              />
            ))}
          </div>
        )}

        <p className="font-body text-body-lg whitespace-pre-line">{f.description}</p>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <dt className="font-label text-label-md">Adresse</dt>
            <dd className="font-body text-body-md text-light-on-surface-variant">{[f.adresse, f.quartier].filter(Boolean).join(', ') || 'Non précisée'}</dd>
          </div>
          {f.horaires && (
            <div>
              <dt className="font-label text-label-md">Horaires</dt>
              <dd className="font-body text-body-md text-light-on-surface-variant">{f.horaires}</dd>
            </div>
          )}
        </dl>

        <section className="panel flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md">Contacter directement</h2>
          <ContactPro fiche={f} />
          <p className="field-hint">ËLLËG ne prend aucune commission et n’intervient pas dans la prestation. Convenez du prix avant de commencer.</p>
        </section>

        <footer className="pt-gutter-md border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {f.verifie && f.verifie_le
              ? `Vérifiée le ${dateFr(f.verifie_le)} par un référent ËLLËG.`
              : 'Fiche publiée après modération, pas encore vérifiée sur place.'}
          </p>
          <Link href={`/signaler?type=pro&id=${f.id}`} className="btn-danger shrink-0">
            <Icon name="flag" /> Signaler
          </Link>
        </footer>
      </article>
    </Main>
  );
}
