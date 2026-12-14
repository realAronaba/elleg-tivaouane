import { AdminPage, Stat } from '@/components/admin';
import { Notice } from '@/components/ui';
import { can, requireUser } from '@/lib/auth';
import { one } from '@/lib/db';

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ refus?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const s = await one<{
    attente_idees: number; attente_refl: number; attente_comm: number; signalements: number;
    a_qualifier: number; inscriptions_30j: number; idees_30j: number; services_anciens: number; annonces_actives: number;
  }>(`SELECT
      (SELECT count(*)::int FROM ideas WHERE moderation = 'en_attente') AS attente_idees,
      (SELECT count(*)::int FROM reflections WHERE moderation = 'en_attente') AS attente_refl,
      (SELECT count(*)::int FROM comments WHERE moderation = 'en_attente') AS attente_comm,
      (SELECT count(*)::int FROM reports WHERE statut = 'ouvert') AS signalements,
      (SELECT count(*)::int FROM ideas WHERE moderation = 'publiee' AND statut IN ('deposee','en_discussion','a_l_etude')) AS a_qualifier,
      (SELECT count(*)::int FROM enrollments WHERE created_at > now() - interval '30 days') AS inscriptions_30j,
      (SELECT count(*)::int FROM ideas WHERE created_at > now() - interval '30 days') AS idees_30j,
      (SELECT count(*)::int FROM services WHERE publiee AND verifie_le < current_date - 90) AS services_anciens,
      (SELECT count(*)::int FROM opportunities WHERE publiee AND coalesce(date_limite, date_evenement, current_date) >= current_date) AS annonces_actives`);
  const aModerer = (s?.attente_idees ?? 0) + (s?.attente_refl ?? 0) + (s?.attente_comm ?? 0);

  return (
    <AdminPage title={`Bonjour ${user.nom.split(' ')[0]}`} intro="Ce qui attend l’équipe aujourd’hui.">
      {sp.refus && <Notice tone="warning">Votre rôle ne donne pas accès à cette page.</Notice>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {can(user, 'moderer') && <Stat label="Contenus à modérer" value={aModerer} hint={`${s?.attente_idees} idées · ${s?.attente_refl} réflexions · ${s?.attente_comm} commentaires`} href="/admin/moderation" />}
        {can(user, 'signalements') && <Stat label="Signalements ouverts" value={s?.signalements ?? 0} href="/admin/signalements" />}
        {can(user, 'qualifier') && <Stat label="Idées en attente de décision" value={s?.a_qualifier ?? 0} href="/admin/idees" />}
        {can(user, 'formations') && <Stat label="Inscriptions (30 jours)" value={s?.inscriptions_30j ?? 0} href="/admin/inscriptions" />}
        {can(user, 'contenus') && <Stat label="Fiches services à revérifier" value={s?.services_anciens ?? 0} hint="Vérifiées il y a plus de 90 jours" href="/admin/services" />}
        {can(user, 'contenus') && <Stat label="Annonces actives" value={s?.annonces_actives ?? 0} href="/admin/opportunites" />}
        <Stat label="Idées déposées (30 jours)" value={s?.idees_30j ?? 0} />
      </div>
    </AdminPage>
  );
}
