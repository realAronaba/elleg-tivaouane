import Link from 'next/link';
import type { Metadata } from 'next';
import { FicheProCard } from '@/components/FicheProCard';
import { ServicesTabs } from '@/components/ServicesTabs';
import { Chips, Empty, Icon, Main, Notice } from '@/components/ui';
import { ANNUAIRE_CATEGORIES } from '@/lib/constants';
import { countAnnuaire, listAnnuaire } from '@/lib/data/annuaire';
import { getQuartiers } from '@/lib/data/quartiers';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = {
  title: 'Artisans & commerçants',
  description: 'Annuaire vérifié des artisans, commerçants et prestataires de Tivaouane.',
};
export const dynamic = 'force-dynamic';

type Search = Promise<{ q?: string; categorie?: string; quartier?: string; verifies?: string }>;

export default async function AnnuairePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const categorie = sp.categorie && sp.categorie in ANNUAIRE_CATEGORIES ? sp.categorie : undefined;
  const quartier = entier(sp.quartier) || undefined;
  const verifies = sp.verifies === '1';
  const [fiches, quartiers, stats] = await Promise.all([listAnnuaire({ q, categorie, quartier, verifies }), getQuartiers(), countAnnuaire()]);

  const lien = (cat?: string) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (cat) p.set('categorie', cat);
    if (quartier) p.set('quartier', String(quartier));
    if (verifies) p.set('verifies', '1');
    const s = p.toString();
    return s ? `/services/annuaire?${s}` : '/services/annuaire';
  };

  return (
    <Main>
      <section className="flex flex-col gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="eyebrow">Pilier 3 · Économie locale</span>
            <h1 className="font-display text-display-md-mobile md:text-display-md">Artisans & commerçants</h1>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Trouvez un artisan, un commerçant ou un prestataire de Tivaouane et contactez-le directement. Les fiches marquées « Vérifié » ont été contrôlées par un référent ËLLËG.
            </p>
          </div>
          <Link href="/services/annuaire/inscrire" className="btn-secondary shrink-0">
            <Icon name="add_business" /> Inscrire mon activité
          </Link>
        </div>
        <ServicesTabs actif="annuaire" />
        <dl className="grid grid-cols-2 md:grid-cols-3 gap-gutter-md">
          <div className="panel flex flex-col">
            <dt className="font-body text-body-sm text-light-on-surface-variant">Activités référencées</dt>
            <dd className="font-headline text-headline-lg tabular-nums">{stats.publiees}</dd>
          </div>
          <div className="panel flex flex-col">
            <dt className="font-body text-body-sm text-light-on-surface-variant">Fiches vérifiées</dt>
            <dd className="font-headline text-headline-lg tabular-nums">{stats.verifiees}</dd>
          </div>
          <div className="panel hidden md:flex flex-col">
            <dt className="font-body text-body-sm text-light-on-surface-variant">Inscription</dt>
            <dd className="font-body text-body-md">Gratuite, sans compte, publiée après modération.</dd>
          </div>
        </dl>
        <form role="search" action="/services/annuaire" className="flex flex-col lg:flex-row gap-gutter-sm lg:items-end">
          {categorie && <input type="hidden" name="categorie" value={categorie} />}
          <label className="flex-1 flex flex-col gap-gutter-xs">
            <span className="field-label">Que cherchez-vous ?</span>
            <input type="search" name="q" defaultValue={q} placeholder="Menuisier, couturière, réparation téléphone, thiéré…" className="input" />
          </label>
          <label className="flex flex-col gap-gutter-xs lg:w-56">
            <span className="field-label">Quartier</span>
            <select name="quartier" defaultValue={quartier ?? ''} className="input">
              <option value="">Tous les quartiers</option>
              {quartiers.map((qu) => (
                <option key={qu.id} value={qu.id}>{qu.nom}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-gutter-sm font-body text-body-md lg:pb-gutter-sm">
            <input type="checkbox" name="verifies" value="1" defaultChecked={verifies} className="rounded-sm border-light-outline text-light-primary" />
            Vérifiés uniquement
          </label>
          <button type="submit" className="btn-primary">
            <Icon name="search" /> Chercher
          </button>
        </form>
        <Chips
          items={[
            { href: lien(), label: 'Toutes les catégories', active: !categorie },
            ...Object.entries(ANNUAIRE_CATEGORIES).map(([k, label]) => ({ href: lien(k), label, active: categorie === k })),
          ]}
        />
      </section>

      {fiches.length === 0 ? (
        <Empty>
          Aucune activité ne correspond à votre recherche.{' '}
          <Link href="/services/annuaire/inscrire" className="text-light-primary underline">Vous connaissez quelqu’un ? Inscrivez son activité avec son accord.</Link>
        </Empty>
      ) : (
        <section aria-label="Résultats" className="flex flex-col gap-gutter-md">
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            {fiches.length} activité{fiches.length > 1 ? 's' : ''}{q ? ` pour « ${q} »` : ''}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {fiches.map((f) => (
              <FicheProCard key={f.id} fiche={f} />
            ))}
          </div>
        </section>
      )}

      <Notice tone="info" title="Comment fonctionne la vérification ?">
        Un référent ËLLËG contrôle l’existence de l’activité (visite ou appel) et la cohérence des informations, puis attribue le badge « Vérifié » avec sa date.
        Ce badge n’est ni une garantie de qualité ni une recommandation : convenez toujours du prix et des conditions avant une prestation.
        Une information fausse ? Utilisez « Signaler » sur la fiche.
      </Notice>
    </Main>
  );
}
