import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/ActionForm';
import { Field, Main } from '@/components/ui';
import { REPORT_CIBLES, REPORT_MOTIFS } from '@/lib/constants';
import { one } from '@/lib/db';
import { signaler } from './actions';
import { entier } from '@/lib/valeurs';

export const metadata: Metadata = { title: 'Signaler', robots: { index: false } };
export const dynamic = 'force-dynamic';

// Titre et lien de retour de l'élément signalé.
async function describe(type: string, id: number): Promise<{ titre: string; href: string } | null> {
  switch (type) {
    case 'idea': {
      const r = await one<{ titre: string; reference: string }>('SELECT titre, reference FROM ideas WHERE id = $1', [id]);
      return r && { titre: r.titre, href: `/citoyen/${r.reference}` };
    }
    case 'reflection': {
      const r = await one<{ titre: string }>('SELECT titre FROM reflections WHERE id = $1', [id]);
      return r && { titre: r.titre, href: `/cap-sur-demain/${id}` };
    }
    case 'service': {
      const r = await one<{ titre: string }>('SELECT titre FROM services WHERE id = $1', [id]);
      return r && { titre: r.titre, href: `/services?fiche=${id}` };
    }
    case 'opportunity': {
      const r = await one<{ titre: string }>('SELECT titre FROM opportunities WHERE id = $1', [id]);
      return r && { titre: r.titre, href: `/opportunites/${id}` };
    }
    case 'formation': {
      const r = await one<{ titre: string; slug: string }>('SELECT titre, slug FROM formations WHERE id = $1', [id]);
      return r && { titre: r.titre, href: `/academy/${r.slug}` };
    }
    case 'pro': {
      const r = await one<{ nom: string }>(`SELECT nom FROM annuaire WHERE id = $1 AND moderation = 'publiee'`, [id]);
      return r && { titre: r.nom, href: `/services/annuaire/${id}` };
    }
    default:
      return null;
  }
}

export default async function SignalerPage({ searchParams }: { searchParams: Promise<{ type?: string; id?: string }> }) {
  const sp = await searchParams;
  const type = sp.type ?? '';
  const id = entier(sp.id);
  if (!(type in REPORT_CIBLES) || !id) notFound();
  const cible = await describe(type, id);
  if (!cible) notFound();
  const erreur = ['service', 'opportunity', 'formation', 'pro'].includes(type);
  // Les motifs « activité fermée » et « arnaque » ne concernent que l'annuaire.
  const motifs = Object.entries(REPORT_MOTIFS).filter(([k]) => type === 'pro' || !['fermee', 'fraude'].includes(k));

  return (
    <Main narrow>
      <div className="flex flex-col gap-gutter-xs">
        <Link href={cible.href} className="font-label text-label-md text-light-primary hover:underline">← Retour</Link>
        <span className="eyebrow">{REPORT_CIBLES[type]}</span>
        <h1 className="font-display text-display-md-mobile md:text-display-md">{erreur ? 'Signaler une erreur' : 'Signaler un contenu'}</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">« {cible.titre} »</p>
      </div>
      <div className="card">
        <ActionForm
          action={signaler}
          submitLabel="Envoyer le signalement"
          successChildren={<p className="font-body text-body-md">Un membre de l’équipe vérifie chaque signalement. Si vous avez laissé un contact, nous pourrons vous répondre.</p>}
          successLink={{ href: cible.href, label: 'Revenir à la page' }}
        >
          <input type="hidden" name="cible_type" value={type} />
          <input type="hidden" name="cible_id" value={id} />
          <Field label="Motif" htmlFor="motif">
            <select id="motif" name="motif" required defaultValue={erreur ? 'erreur' : ''} className="input">
              <option value="" disabled>Choisir…</option>
              {motifs.map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Précisions (facultatif)" htmlFor="details" hint={erreur ? 'Quelle information est inexacte ? Quelle est la bonne ?' : 'Qu’est-ce qui pose problème ?'}>
            <textarea id="details" name="details" rows={4} maxLength={1500} className="input" />
          </Field>
          <Field label="Téléphone ou e-mail pour vous répondre (facultatif)" htmlFor="contact">
            <input id="contact" name="contact" maxLength={120} className="input" />
          </Field>
        </ActionForm>
      </div>
    </Main>
  );
}
