# CLAUDE.md — ËLLËG Tivaouane

@AGENTS.md

Plateforme citoyenne de Tivaouane, slogan « Ensemble, construisons notre ville » (titre d’accueil, pied de page, métadonnées). Application **Next.js 16 (App Router) + PostgreSQL**, écrite en TypeScript, fidèle aux maquettes Google Stitch et au cahier des charges V3.
Les échanges avec le porteur du projet, les textes de l'interface et les messages de commit se font **en français**.

## Commandes

```bash
cp .env.example .env     # identifiants PostgreSQL (fichier ignoré par git)
npm install
npm run db:setup         # migrations + données de démo ; affiche une fois le mot de passe de admin@elleg.local
npm run dev              # http://localhost:3000
npm run lint             # vérification TypeScript (tsc --noEmit)
npm run build && npm run start
npm run db:migrate       # applique seulement les nouvelles migrations
node scripts/seed-annuaire.mjs   # fiches de démonstration de l'annuaire (si vide)
npm run admin:create -- email "Nom" "mot-de-passe" role   # role : admin, moderateur, animateur, pedagogique, referent
node scripts/fetch-images.mjs   # (optionnel) télécharge des images distantes dans public/images/
```

## Structure

- `app/` : pages publiques par espace. `citoyen/` (idées), `academy/` (formations, leçons, quiz, attestation), `services/` (démarches + `services/annuaire/` : annuaire des artisans et commerçants), `opportunites/`, `cap-sur-demain/` (réflexions). Pages transversales : `recherche/`, `mon-suivi/`, `signaler/`, `charte/`, `relais/`, `donnees/`.
- `app/**/actions.ts` : server actions (validation avec zod ou les helpers de `lib/forms.ts`).
- `app/admin/` : back-office. `connexion/`, `(espace)/` (pages protégées), `actions.ts`, `export/[kind]/route.ts` (CSV).
- `lib/` : `db.ts` (pool `pg`, `query`, `one`), `auth.ts` (sessions, RBAC `PERMISSIONS`, `requireUser`, `audit`), `visitor.ts` (cookie anonyme `elleg_vid`), `constants.ts` (statuts, thèmes, critères), `format.ts`, `nav.ts`, `data/*` (requêtes SQL par domaine).
- `components/` : `SiteHeader`, `SiteFooter`, `ui.tsx` (Badge, Icon, Notice…), `Pilier` (couleur de chaque pilier et bandeau de tête `EntetePilier`), `HeroVision` (vidéo et slogan de l'accueil), `ActionForm` (formulaires avec `useActionState`), `admin.tsx`.
- `db/migrations/NNN_nom.sql` : schéma SQL, appliqué dans l'ordre et suivi dans `schema_migrations`. `scripts/seed.mjs` est idempotent.
- `design/stitch/` : exports Stitch d'origine (référence visuelle, ne pas servir). `design/DESIGN.md` : design system.
- `public/` : logos, favicon, manifest, `images/`, `videos/` (survol 3D de la mosquée et gare, versions 480 et 720).

## Règles métier

- **Pas de compte citoyen.** Le suivi passe par des codes : `CIT-001` pour une idée, `ACA-XXXXXX` pour une inscription. Les soutiens et la progression sont liés au cookie anonyme.
- Toute contribution publique (idée, réflexion, commentaire) arrive en `moderation = 'en_attente'` et n'est visible qu'après publication dans le back-office. Les masquages exigent un motif.
- Les décisions `retenue`, `non_retenue` et `a_reformuler` exigent une réponse motivée publique. Une décision ËLLËG ne doit jamais être présentée comme un engagement municipal.
- Annuaire (`annuaire`, références `PRO-xxx`) : inscription publique sans compte avec consentement, publiée après modération ; le badge « Vérifié » (date + note de contrôle) est attribué par un référent ou l'animation (permission `verifier`). Photos stockées en base (`annuaire_photos`, 3 × 2 Mo, type vérifié par les octets), servies par `services/annuaire/photo/[id]` (photos d'une fiche non publiée réservées à l'équipe).
- Qualification d'une idée : grille de 8 critères notés de 0 à 3 (`CRITERES` dans `lib/constants.ts`).
- Les actions du back-office sont tracées avec `audit()`. Vérifier les droits avec `requireUser('permission')` dans chaque page et chaque action.
- **Le Lab / « Réaliser » a été supprimé** (projets, jalons, preuves). Ne pas le réintroduire, et ignorer ces parties du cahier des charges.
- Les titres de page n'ont pas le préfixe « ËLLËG ». Le logo de l'en-tête affiche « ËLLËG / Tivaouane ».
- **Aucune mention de « 2035 » ni de « Vision 2035 »** sur le site (demande du porteur du projet) : écrire « demain ». Les exports `design/stitch/` d'origine ne font pas foi sur ce point.

## Design

- Tailwind v3 avec les jetons Stitch (`tailwind.config.js`) : couleurs `light-*` (sarcelle `light-primary` #004352, safran `light-secondary` #8C5000), espacements `gutter-*`, polices Bricolage Grotesque (titres), DM Sans (texte), IBM Plex Mono (libellés), icônes Material Symbols.
- Chaque pilier a sa couleur, tirée du survol 3D de la mosquée (`components/Pilier.tsx`) : Citoyen or, Academy sarcelle, Services vert, Opportunités rouge brique, Cap sur Demain bleu ciel. La même couleur sert sur l'accueil et en tête de page.
- Réutiliser les classes de `app/globals.css` (`btn-primary`, `btn-secondary`, `card`, `panel`, `input`, `chip`, `eyebrow`…) et les composants de `components/ui.tsx` avant d'en créer de nouveaux.
- Les icônes Material Symbols forcent `display:inline-block`. Pour les afficher ou les masquer, les envelopper dans un `<span>`.
- Interface mobile d'abord et accessible : libellés de formulaire, contrastes AA, focus visible, pas d'information portée par la couleur seule.
- Ne pas lier d'images `lh3.googleusercontent.com` : elles exigent une connexion Google. Mettre les images dans `public/images/`.

## Sécurité

- **Ne jamais commiter `.env`** ni aucun identifiant. Seul `.env.example` (valeurs factices) est versionné. Le dépôt est public.
- Requêtes SQL toujours paramétrées (`$1`, `$2`…), jamais de concaténation de valeurs utilisateur. Identifiants venant d'une adresse ou d'un formulaire : passer par `entier()` (`lib/valeurs.ts`) ou zod `.int().positive().max(2_147_483_647)`.
- Les mots de passe sont hachés avec bcrypt (10 caractères minimum). Les sessions sont stockées hachées (sha256), cookie `__Host-elleg_session` en production (`HttpOnly`, `SameSite=Strict`). Toute modification d'un compte ferme ses sessions.
- Anti-abus (`lib/securite.ts`, table `rate_limits`) : connexion limitée par e-mail (5) et par IP hachée (20) sur 15 min ; chaque formulaire public appelle `garde(fd, type)` après validation (champ piège `site_web` ajouté par `ActionForm` + limite par IP). Nouvelle action publique = nouvelle entrée dans `LIMITES`.
- Redirections du back-office construites à partir d'un champ de formulaire : toujours via `cheminAdmin()` (`lib/chemins.ts`). Liens externes saisis : `https://` uniquement.
- En-têtes de sécurité (CSP, HSTS, X-Frame-Options…) dans `next.config.ts`. Ajouter une source externe (script, image, police) exige de l'ajouter à la CSP.
- `instrumentation.ts` + `lib/config.ts` : en production, le serveur refuse de démarrer si une variable PG manque, si le mot de passe est faible ou si une base distante n'a pas `PGSSLMODE=require`. En production, utiliser le rôle limité de `db/roles.sql`.
- Les exports CSV neutralisent les formules (`=`, `+`, `-`, `@`, tabulation, retour chariot).
- Tests de sécurité : `npm run test:securite` (Playwright, `tests/securite.spec.ts`) sur une base de **test** uniquement, serveur lancé avec `npm run build && npm run start`. Ils tournent aussi sur GitHub (`.github/workflows/securite.yml`), avec CodeQL et Dependabot.

## Avant de livrer

1. `npm run lint` sans erreur, et `npm run test:securite` si l'authentification, une action ou un formulaire change.
2. Tester les pages touchées avec `npm run dev` : parcours public et, si besoin, back-office avec un compte du bon rôle.
3. Si le schéma change, ajouter une nouvelle migration `db/migrations/00X_*.sql` plutôt que modifier `001_init.sql`.

## Déploiement

L'application a besoin de Node.js et d'une base PostgreSQL (Neon, Supabase, Render, VPS…). Branche de travail : `app-nextjs` (dépôt `realAronaba/elleg-tivaouane`).
