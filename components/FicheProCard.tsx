import Link from 'next/link';
import { Badge, Icon } from '@/components/ui';
import { ANNUAIRE_CATEGORIES } from '@/lib/constants';
import type { FichePro } from '@/lib/data/annuaire';
import { numeroInternational } from '@/lib/data/annuaire';
import { dateFr } from '@/lib/format';

export function BadgeVerifie({ fiche }: { fiche: Pick<FichePro, 'verifie' | 'verifie_le'> }) {
  return fiche.verifie ? (
    <Badge tone="success" icon="verified">Vérifié{fiche.verifie_le ? ` · ${dateFr(fiche.verifie_le)}` : ''}</Badge>
  ) : (
    <Badge tone="neutral">Non vérifié</Badge>
  );
}

export function ContactPro({ fiche, compact = false }: { fiche: Pick<FichePro, 'telephone' | 'whatsapp' | 'nom'>; compact?: boolean }) {
  const num = numeroInternational(fiche.telephone);
  return (
    <div className="flex flex-wrap gap-gutter-sm">
      <a href={`tel:+${num}`} className={compact ? 'btn-outline' : 'btn-primary'} aria-label={`Appeler ${fiche.nom} au ${fiche.telephone}`}>
        <Icon name="call" /> {fiche.telephone}
      </a>
      {fiche.whatsapp && (
        <a href={`https://wa.me/${num}`} target="_blank" rel="noopener noreferrer" className="btn-outline" aria-label={`Écrire à ${fiche.nom} sur WhatsApp`}>
          <Icon name="chat" /> WhatsApp
        </a>
      )}
    </div>
  );
}

export function FicheProCard({ fiche }: { fiche: FichePro }) {
  return (
    <article className="card flex flex-col gap-gutter-sm p-0 overflow-hidden">
      <Link href={`/services/annuaire/${fiche.id}`} className="block aspect-[16/9] bg-light-surface-container overflow-hidden" tabIndex={-1} aria-hidden="true">
        {fiche.photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/services/annuaire/photo/${fiche.photos[0]}`} alt="" loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span className="w-full h-full flex items-center justify-center text-light-primary">
            <span className="material-symbols-outlined !text-[56px] opacity-60" aria-hidden="true">storefront</span>
          </span>
        )}
      </Link>
      <div className="flex flex-col gap-gutter-sm px-gutter-md pb-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <span className="eyebrow">{ANNUAIRE_CATEGORIES[fiche.categorie as keyof typeof ANNUAIRE_CATEGORIES] ?? fiche.categorie}</span>
          <BadgeVerifie fiche={fiche} />
        </div>
        <h2 className="font-title text-title-lg">
          <Link href={`/services/annuaire/${fiche.id}`} className="hover:underline">{fiche.nom}</Link>
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-gutter-xs">
          <Icon name="handyman" className="text-light-primary text-body-md" /> {fiche.metier}
          {fiche.quartier && (
            <>
              <span aria-hidden="true">·</span>
              <Icon name="location_on" className="text-light-primary text-body-md" /> {fiche.quartier}
            </>
          )}
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">{fiche.description}</p>
        <div className="pt-gutter-sm border-t border-light-outline-variant">
          <ContactPro fiche={fiche} compact />
        </div>
      </div>
    </article>
  );
}
