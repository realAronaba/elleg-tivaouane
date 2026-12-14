import { Badge } from './ui';
import { IDEA_STATUTS, REFLECTION_STATUTS, type IdeaStatut } from '@/lib/constants';

const ICONS: Partial<Record<IdeaStatut, string>> = { retenue: 'check_circle', a_l_etude: 'schedule', a_reformuler: 'edit' };

export function IdeaStatusBadge({ statut }: { statut: IdeaStatut }) {
  const s = IDEA_STATUTS[statut];
  return <Badge tone={s.badge} icon={ICONS[statut]}>{s.label}</Badge>;
}

export function ReflectionStatusBadge({ statut }: { statut: keyof typeof REFLECTION_STATUTS }) {
  const s = REFLECTION_STATUTS[statut];
  return <Badge tone={s.badge}>{s.label}</Badge>;
}
