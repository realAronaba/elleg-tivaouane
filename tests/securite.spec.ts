import { expect, test, type Page } from '@playwright/test';
import { cheminAdmin } from '../lib/chemins';
import { verifierConfiguration } from '../lib/config';
import { compte, contexte, ipFictive, sql } from './outils';

// ---------------------------------------------------------------------------
// 1. En-têtes de sécurité
// ---------------------------------------------------------------------------
test.describe('En-têtes HTTP', () => {
  for (const chemin of ['/', '/admin/connexion', '/citoyen']) {
    test(`présents sur ${chemin}`, async ({ request }) => {
      const r = await request.get(chemin);
      const h = r.headers();
      expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
      expect(h['content-security-policy']).toContain("object-src 'none'");
      expect(h['x-frame-options']).toBe('DENY');
      expect(h['x-content-type-options']).toBe('nosniff');
      expect(h['strict-transport-security']).toContain('max-age=');
      expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(h['x-powered-by']).toBeUndefined();
    });
  }
});

// ---------------------------------------------------------------------------
// 2. Injections SQL et HTML
// ---------------------------------------------------------------------------
test.describe('Injections', () => {
  const charges = ["' OR '1'='1", "'; DROP TABLE users; --", "1 UNION SELECT password_hash FROM users --", '%\' AND pg_sleep(5) --'];

  test('les champs de recherche et de suivi résistent aux injections SQL', async ({ request }) => {
    for (const c of charges) {
      for (const url of [`/recherche?q=${encodeURIComponent(c)}`, `/mon-suivi?code=${encodeURIComponent('CIT-1' + c)}`, `/services/annuaire?q=${encodeURIComponent(c)}`, `/citoyen?q=${encodeURIComponent(c)}`]) {
        const t0 = Date.now();
        const r = await request.get(url, { maxRedirects: 0 });
        expect(r.status(), url).toBeLessThan(500);
        expect(Date.now() - t0, `${url} ne doit pas exécuter pg_sleep`).toBeLessThan(4000);
        expect(await r.text()).not.toContain('$2b$');
      }
    }
    // La table des comptes existe toujours.
    const [{ n }] = await sql<{ n: number }>('SELECT count(*)::int AS n FROM users');
    expect(n).toBeGreaterThan(0);
  });

  test('les identifiants dans les adresses sont vérifiés', async ({ request }) => {
    for (const id of ['1 OR 1=1', "1'", '-1', '99999999999999999999', 'abc']) {
      const r = await request.get(`/services/annuaire/photo/${encodeURIComponent(id)}`);
      expect(r.status(), id).toBe(404);
    }
    const r = await request.get(`/citoyen/${encodeURIComponent("CIT-001' OR '1'='1")}`);
    expect(r.status()).toBeLessThan(500);
  });

  test('un script dans la recherche est affiché comme du texte, jamais exécuté', async ({ page }) => {
    await page.goto(`/recherche?q=${encodeURIComponent('<script>window.__pirate=1</script><img src=x onerror="window.__pirate=2">')}`);
    expect(await page.evaluate(() => (window as unknown as { __pirate?: number }).__pirate)).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 3. Accès au back-office
// ---------------------------------------------------------------------------
test.describe('Contrôle d’accès', () => {
  test('sans connexion, toutes les pages du back-office renvoient vers la connexion', async ({ request }) => {
    for (const chemin of ['/admin', '/admin/moderation', '/admin/utilisateurs', '/admin/annuaire', '/admin/inscriptions', '/admin/signalements']) {
      const r = await request.get(chemin, { maxRedirects: 0 });
      expect([303, 307, 308], chemin).toContain(r.status());
      expect(r.headers()['location'], chemin).toContain('/admin/connexion');
    }
  });

  test('sans connexion, les exports CSV sont refusés', async ({ request }) => {
    for (const kind of ['inscriptions', 'indicateurs']) {
      const r = await request.get(`/admin/export/${kind}`);
      expect(r.status()).toBe(401);
    }
  });

  test('un faux cookie de session ne donne aucun accès', async ({ request }) => {
    const r = await request.get('/admin/utilisateurs', {
      maxRedirects: 0,
      headers: { cookie: 'elleg_session=faux-jeton; __Host-elleg_session=faux-jeton' },
    });
    expect(r.headers()['location']).toContain('/admin/connexion');
  });

  test('un modérateur ne peut ni gérer les comptes ni exporter les inscriptions', async ({ browser }) => {
    const { email, password } = await compte('moderateur');
    const ctx = await contexte(browser);
    const page = await ctx.newPage();
    await connexion(page, email, password);
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/utilisateurs');
    await expect(page).toHaveURL(/refus=1/);
    const r = await page.request.get('/admin/export/inscriptions');
    expect(r.status()).toBe(403);
    await ctx.close();
  });

  test('le cookie de session est protégé (HttpOnly, SameSite=Strict)', async ({ browser }) => {
    const { email, password } = await compte('animateur');
    const ctx = await contexte(browser);
    const page = await ctx.newPage();
    await connexion(page, email, password);
    const cookie = (await ctx.cookies()).find((c) => c.name.endsWith('elleg_session'));
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe('Strict');
    expect(await page.evaluate(() => document.cookie)).not.toContain('elleg_session');
    await ctx.close();
  });
});

// ---------------------------------------------------------------------------
// 4. Force brute et spam
// ---------------------------------------------------------------------------
test.describe('Limites anti-abus', () => {
  test('la connexion est bloquée après 5 mots de passe erronés, même avec le bon ensuite', async ({ browser }) => {
    const { email, password } = await compte('referent');
    const ctx = await contexte(browser);
    const page = await ctx.newPage();
    for (let i = 0; i < 5; i++) {
      await connexion(page, email, 'mauvais-mot-de-passe');
      await expect(page.locator('form [role="alert"]')).toContainText('incorrect');
    }
    await connexion(page, email, password);
    await expect(page.locator('form [role="alert"]')).toContainText('Trop de tentatives');
    // Le blocage est en base : il survit à un redémarrage du serveur.
    const rows = await sql<{ n: number }>('SELECT n FROM rate_limits WHERE cle = $1', [`connexion:email:${email}`]);
    expect(rows[0]?.n).toBeGreaterThanOrEqual(5);
    await ctx.close();
  });

  test('changer l’adresse IP ne contourne pas le blocage par e-mail', async ({ browser }) => {
    const { email, password } = await compte('referent');
    for (let i = 0; i < 5; i++) {
      const ctx = await contexte(browser, ipFictive());
      const page = await ctx.newPage();
      await connexion(page, email, 'mauvais-mot-de-passe');
      await ctx.close();
    }
    const ctx = await contexte(browser, ipFictive());
    const page = await ctx.newPage();
    await connexion(page, email, password);
    await expect(page.locator('form [role="alert"]')).toContainText('Trop de tentatives');
    await ctx.close();
  });

  test('le champ piège arrête les robots sans rien enregistrer', async ({ browser }) => {
    const ctx = await contexte(browser);
    const page = await ctx.newPage();
    const titre = `Robot ${Date.now()} propose une idée`;
    await remplirIdee(page, titre);
    await page.evaluate(() => {
      const champ = document.querySelector<HTMLInputElement>('input[name="site_web"]');
      if (champ) champ.value = 'http://spam.example';
    });
    await page.getByRole('button', { name: /envoyer|déposer|proposer/i }).click();
    await expect(page.getByRole('status')).toBeVisible();
    expect(await sql('SELECT 1 FROM ideas WHERE titre = $1', [titre])).toHaveLength(0);
    await ctx.close();
  });

  test('au-delà de 5 idées par heure depuis la même connexion, les envois sont refusés', async ({ browser }) => {
    const ctx = await contexte(browser);
    const page = await ctx.newPage();
    for (let i = 1; i <= 6; i++) {
      await remplirIdee(page, `Idée de test numéro ${i} ${Date.now()}`);
      await page.getByRole('button', { name: /envoyer|déposer|proposer/i }).click();
      if (i <= 5) await expect(page.getByRole('status')).toBeVisible();
      else await expect(page.locator('form [role="alert"]')).toContainText('Trop d’envois');
    }
    await ctx.close();
  });
});

// ---------------------------------------------------------------------------
// 5. Academy : on ne peut pas tricher sur la progression
// ---------------------------------------------------------------------------
test('une leçon inventée n’est pas comptée dans la progression', async ({ browser }) => {
  const [f] = await sql<{ id: number; slug: string }>(
    'SELECT f.id, f.slug FROM formations f WHERE f.publiee AND EXISTS (SELECT 1 FROM lessons l WHERE l.formation_id = f.id) ORDER BY f.id LIMIT 1',
  );
  test.skip(!f, 'Aucune formation publiée dans la base de test.');
  const ctx = await contexte(browser);
  const page = await ctx.newPage();
  await page.goto(`/academy/${f.slug}`);
  await page.locator('input[name="nom"]').fill('Testeur sécurité');
  await page.locator('select[name="auto_eval_avant"]').selectOption({ index: 1 });
  await page.locator('input[name="consentement"]').check();
  await page.getByRole('button', { name: 'Commencer la leçon 1' }).click();
  await expect(page).toHaveURL(new RegExp(`/academy/${f.slug}/lecon/1`));

  // On falsifie le numéro de leçon envoyé par le formulaire.
  await page.evaluate(() => {
    document.querySelector<HTMLInputElement>('input[name="ordre"]')!.value = '999';
    const total = document.querySelector<HTMLInputElement>('input[name="total"]');
    if (total) total.value = '1';
  });
  await page.locator('form:has(input[name="ordre"]) button[type="submit"]').click();
  await page.waitForLoadState('networkidle');

  const vid = (await ctx.cookies()).find((c) => c.name === 'elleg_vid')!.value;
  const [e] = await sql<{ lecons_terminees: number[] }>('SELECT lecons_terminees FROM enrollments WHERE visitor_id = $1 AND formation_id = $2', [vid, f.id]);
  expect(e.lecons_terminees).not.toContain(999);
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 6. Règles sans serveur : redirections et configuration de production
// ---------------------------------------------------------------------------
test.describe('Règles internes', () => {
  test('les redirections du back-office restent sur le site', () => {
    expect(cheminAdmin('/admin/annuaire?etat=en_attente', '/admin')).toBe('/admin/annuaire?etat=en_attente');
    for (const piege of ['https://pirate.example', '//pirate.example', '/admin//pirate.example', '/\\pirate.example', 'javascript:alert(1)', '/citoyen', '/admin/../x']) {
      expect(cheminAdmin(piege, '/admin'), piege).toBe('/admin');
    }
  });

  test('la production refuse un paramétrage dangereux', () => {
    const base = { NODE_ENV: 'production', PGHOST: 'db.exemple.net', PGDATABASE: 'elleg', PGUSER: 'elleg_app' } as NodeJS.ProcessEnv;
    const erreurs = (env: NodeJS.ProcessEnv) => verifierConfiguration(env).filter((c) => c.niveau === 'erreur');
    expect(erreurs({ ...base, PGPASSWORD: 'postgres', PGSSLMODE: 'require' })).toHaveLength(1);
    expect(erreurs({ ...base, PGPASSWORD: 'Un-tres-long-mot-de-passe-aleatoire' })).toHaveLength(1); // pas de SSL
    expect(erreurs({ ...base, PGPASSWORD: undefined, PGSSLMODE: 'require' })).toHaveLength(1);
    expect(erreurs({ ...base, PGPASSWORD: 'Un-tres-long-mot-de-passe-aleatoire', PGSSLMODE: 'verify-full' })).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
async function connexion(page: Page, email: string, password: string) {
  await page.goto('/admin/connexion');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.waitForLoadState('networkidle');
}

async function remplirIdee(page: Page, titre: string) {
  await page.goto('/citoyen/deposer');
  await page.locator('input[name="titre"]').fill(titre);
  await page.locator('textarea[name="probleme"], input[name="probleme"]').fill('Description du besoin assez longue pour passer la validation du formulaire.');
  await page.locator('select[name="theme"]').selectOption({ index: 1 });
  await page.locator('select[name="quartier_id"]').selectOption({ index: 1 });
  await page.locator('input[name="auteur_nom"]').fill('Testeur');
  await page.locator('input[name="charte"]').check();
}
