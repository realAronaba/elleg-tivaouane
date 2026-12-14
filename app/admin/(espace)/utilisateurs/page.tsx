import type { Metadata } from 'next';
import { AdminPage, Table, Td } from '@/components/admin';
import { Badge, Field } from '@/components/ui';
import { requireUser, PERMISSIONS } from '@/lib/auth';
import { ROLES, type Role } from '@/lib/constants';
import { query } from '@/lib/db';
import { dateFr } from '@/lib/format';
import { basculerUtilisateur, creerUtilisateur } from '../../actions';

export const metadata: Metadata = { title: 'Comptes & rôles' };

const PERM_LABELS: Record<string, string> = {
  moderer: 'modération',
  qualifier: 'qualification des idées',
  decider: 'décisions et synthèses',
  contenus: 'fiches services et annonces',
  formations: 'formations et inscriptions',
  signalements: 'signalements',
  indicateurs: 'indicateurs',
};

export default async function UtilisateursPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const me = await requireUser('utilisateurs');
  const { ok } = await searchParams;
  const users = await query<{ id: number; email: string; nom: string; role: Role; actif: boolean; created_at: Date }>(
    'SELECT id, email, nom, role, actif, created_at FROM users ORDER BY actif DESC, nom',
  );
  const droits = (role: Role) =>
    role === 'admin' ? 'tous les droits' : Object.entries(PERMISSIONS).filter(([, roles]) => (roles as readonly Role[]).includes(role)).map(([p]) => PERM_LABELS[p]).join(', ');

  return (
    <AdminPage title="Comptes & rôles" intro="Chaque membre de l’équipe n’a accès qu’aux écrans de son rôle." ok={ok}>
      <Table head={['Membre', 'Rôle', 'Droits', 'Créé le', 'État', '']}>
        {users.map((u) => (
          <tr key={u.id}>
            <Td>{u.nom}<span className="block text-light-on-surface-variant">{u.email}</span></Td>
            <Td>{ROLES[u.role]}</Td>
            <Td className="text-light-on-surface-variant">{droits(u.role)}</Td>
            <Td className="whitespace-nowrap">{dateFr(u.created_at)}</Td>
            <Td>{u.actif ? <Badge tone="success">Actif</Badge> : <Badge tone="neutral">Désactivé</Badge>}</Td>
            <Td>
              {u.id !== me.id && (
                <form action={basculerUtilisateur}>
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn-ghost py-1">{u.actif ? 'Désactiver' : 'Réactiver'}</button>
                </form>
              )}
            </Td>
          </tr>
        ))}
      </Table>

      <section className="card max-w-2xl flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg">Ajouter ou modifier un membre</h2>
        <form action={creerUtilisateur} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Field label="Nom" htmlFor="nom"><input id="nom" name="nom" required className="input" /></Field>
            <Field label="E-mail" htmlFor="email"><input id="email" name="email" type="email" required className="input" /></Field>
            <Field label="Rôle" htmlFor="role">
              <select id="role" name="role" required className="input" defaultValue="moderateur">
                {Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </Field>
            <Field label="Mot de passe provisoire" htmlFor="password" hint="10 caractères minimum, à transmettre en main propre.">
              <input id="password" name="password" type="password" minLength={10} required autoComplete="new-password" className="input" />
            </Field>
          </div>
          <button className="btn-primary self-start">Enregistrer le compte</button>
        </form>
      </section>
    </AdminPage>
  );
}
