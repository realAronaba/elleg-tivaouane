/** Entier strictement positif accepté par une colonne PostgreSQL `integer`, sinon 0 (aucune ligne ne porte l'identifiant 0). */
export function entier(v: unknown): number {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= 2_147_483_647 ? n : 0;
}
