// Formats d'affichage en français (dates au format « 7 déc. 2026 », comme le demande le design system).
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export function dateFr(value: Date | string | null | undefined, withYear = true): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  const s = `${d.getDate()} ${MOIS[d.getMonth()]}`;
  return withYear ? `${s} ${d.getFullYear()}` : s;
}

export function joursRestants(value: Date | string): number {
  const d = typeof value === 'string' ? new Date(value) : value;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function pluriel(n: number, singulier: string, plurielForme?: string): string {
  return `${n} ${n > 1 ? plurielForme ?? singulier + 's' : singulier}`;
}
