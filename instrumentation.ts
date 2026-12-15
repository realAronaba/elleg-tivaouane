// Exécuté une fois au démarrage du serveur Next.js.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  // Pas de contrôle pendant « next build » : seulement quand le serveur démarre réellement.
  if (process.env.NEXT_PHASE === 'phase-production-build') return;
  const { appliquerVerification } = await import('./lib/config');
  appliquerVerification();
  const { avertirCompteParDefaut } = await import('./lib/config-db');
  await avertirCompteParDefaut();
}
