import type { Metadata } from 'next';
import { AdminPage, Stat, Table, Td } from '@/components/admin';
import { Icon } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { getIndicateurs, pct } from '@/lib/data/indicateurs';

export const metadata: Metadata = { title: 'Indicateurs' };

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="flex items-center gap-gutter-sm">
      <div className="w-32 h-2 rounded-full bg-light-surface-container overflow-hidden">
        <div className="h-full bg-light-primary rounded-full" style={{ width: `${pct(value, max)}%` }} />
      </div>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

export default async function IndicateursPage() {
  await requireUser('indicateurs');
  const { g, quartiers, themes, formations } = await getIndicateurs();
  const maxQ = Math.max(1, ...quartiers.map((q) => q.idees));

  return (
    <AdminPage
      title="Indicateurs"
      intro="Chiffres agrégés et anonymes. Ils mesurent l’activité et les premiers résultats : ils ne suffisent pas à démontrer un impact sans vérification terrain."
      actions={<a href="/admin/export/indicateurs" className="btn-outline"><Icon name="download" /> Exporter en CSV</a>}
    >
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg">Participation citoyenne</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <Stat label="Idées déposées" value={g.idees_total} hint={`${g.idees_publiees} publiées après modération`} />
          <Stat label="Taux de qualification" value={`${pct(g.idees_decidees, g.idees_publiees)} %`} hint={`${g.idees_decidees} idées avec décision`} />
          <Stat label="Décisions motivées" value={`${pct(g.idees_motivees, g.idees_decidees)} %`} hint="Objectif : 100 %" />
          <Stat label="Délai moyen de décision" value={g.delai_moyen_jours !== null ? `${g.delai_moyen_jours} j` : '—'} />
          <Stat label="Idées retenues" value={g.idees_retenues} hint={`${pct(g.idees_retenues, g.idees_publiees)} % des idées publiées`} />
          <Stat label="Soutiens" value={g.soutiens} />
          <Stat label="Commentaires publiés" value={g.commentaires} />
          <Stat label="Réflexions · synthèses" value={`${g.reflexions} · ${g.syntheses}`} />
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg">Apprentissage</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <Stat label="Inscriptions" value={g.inscrits} hint={`${g.termines} parcours terminés (${pct(g.termines, g.inscrits)} %)`} />
          <Stat label="Participants actifs uniques" value={g.participants} hint="Identifiants anonymes distincts" />
          <Stat label="Auto-évaluation avant → après" value={g.eval_apres !== null ? `${g.eval_avant} → ${g.eval_apres}` : '—'} hint="Sur 5, participants ayant fini" />
          <Stat label="Autonomie numérique (Connect)" value={g.connect_apres !== null ? `${g.connect_avant} → ${g.connect_apres}` : '—'} hint={g.quiz_moy !== null ? `Réussite moyenne au quiz : ${g.quiz_moy} %` : undefined} />
        </div>
        <Table head={['Formation', 'Inscrits', 'Terminés', 'Auto-éval. avant → après']} empty={!formations.length}>
          {formations.map((f) => (
            <tr key={f.titre}>
              <Td>{f.titre}</Td>
              <Td className="tabular-nums">{f.inscrits}</Td>
              <Td className="tabular-nums">{f.termines}</Td>
              <Td className="tabular-nums">{f.apres !== null ? `${f.avant} → ${f.apres}` : '—'}</Td>
            </tr>
          ))}
        </Table>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Représentativité des quartiers</h2>
          <Table head={['Quartier', 'Idées', 'Retenues', 'Inscrits']}>
            {quartiers.map((q) => (
              <tr key={q.quartier}>
                <Td>{q.quartier}</Td>
                <Td><Bar value={q.idees} max={maxQ} /></Td>
                <Td className="tabular-nums">{q.retenues}</Td>
                <Td className="tabular-nums">{q.inscrits}</Td>
              </tr>
            ))}
          </Table>
        </section>
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Thèmes des idées</h2>
          <Table head={['Thème', 'Idées']} empty={!themes.length}>
            {themes.map((t) => (
              <tr key={t.theme}>
                <Td>{t.theme}</Td>
                <Td><Bar value={t.idees} max={themes[0]?.idees ?? 1} /></Td>
              </tr>
            ))}
          </Table>
          <p className="field-hint">Signalements : {g.signalements} reçus, {g.signalements_traites} clôturés.</p>
        </section>
      </div>
    </AdminPage>
  );
}
