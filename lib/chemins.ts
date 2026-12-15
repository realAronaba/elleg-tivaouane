/** N'accepte qu'un chemin interne au back-office (évite les redirections vers un autre site). */
export function cheminAdmin(valeur: string | null | undefined, defaut: string): string {
  const v = (valeur ?? '').trim();
  return /^\/admin(\/[\w\-/]*)?(\?[\w=&%-]*)?$/.test(v) && !v.includes('//') ? v : defaut;
}
