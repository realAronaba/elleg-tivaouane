# CLAUDE.md — ËLLËG Tivaouane

@AGENTS.md

Plateforme citoyenne de Tivaouane, slogan « Ensemble, construisons notre ville ! » (titre d’accueil, pied de page, métadonnées). Application **Next.js 16 (App Router) + PostgreSQL**, écrite en TypeScript, fidèle aux maquettes Google Stitch et au cahier des charges V3.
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
- `components/` : `SiteHeader`, `SiteFooter`, `ui.tsx` (Badge, Icon, PageHeader, Notice…), `ActionForm` (formulaires avec `useActionState`), `admin.tsx`.
- `db/migrations/NNN_nom.sql` : schéma SQL, appliqué dans l'ordre et suivi dans `schema_migrations`. `scripts/seed.mjs` est idempotent.
- `design/stitch/` : exports Stitch d'origine (référence visuelle, ne pas servir). `design/DESIGN.md` : design system.
- `public/` : logos, favicon, manifest, `images/` (illustration « Vision Tivaouane 2035 »).

## Règles métier

- **Pas de compte citoyen.** Le suivi passe par des codes : `CIT-001` pour une idée, `ACA-XXXXXX` pour une inscription. Les soutiens et la progression sont liés au cookie anonyme.
- Toute contribution publique (idée, réflexion, commentaire) arrive en `moderation = 'en_attente'` et n'est visible qu'après publication dans le back-office. Les masquages exigent un motif.
- Les décisions `retenue`, `non_retenue` et `a_reformuler` exigent une réponse motivée publique. Une décision ËLLËG ne doit jamais être présentée comme un engagement municipal.
- Annuaire (`annuaire`, références `PRO-xxx`) : inscription publique sans compte avec consentement, publiée après modération ; le badge « Vérifié » (date + note de contrôle) est attribué par un référent ou l'animation (permission `verifier`). Photos stockées en base (`annuaire_photos`, 3 × 2 Mo, type vérifié par les octets), servies par `services/annuaire/photo/[id]` (photos d'une fiche non publiée réservées à l'équipe).
- Qualification d'une idée : grille de 8 critères notés de 0 à 3 (`CRITERES` dans `lib/constants.ts`).
- Les actions du back-office sont tracées avec `audit()`. Vérifier les droits avec `requireUser('permission')` dans chaque page et chaque action.
- **Le Lab / « Réaliser » a été supprimé** (projets, jalons, preuves). Ne pas le réintroduire, et ignorer ces parties du cahier des charges.
- Les titres de page n'ont pas le préfixe « ËLLËG ». Le logo de l'en-tête affiche « ËLLËG / Tivaouane », sans « 2035+ ».

## Design

- Tailwind v3 avec les jetons Stitch (`tailwind.config.js`) : couleurs `light-*` (sarcelle `light-primary` #004352, safran `light-secondary` #8C5000), espacements `gutter-*`, polices Bricolage Grotesque (titres), DM Sans (texte), IBM Plex Mono (libellés), icônes Material Symbols.
- Réutiliser les classes de `app/globals.css` (`btn-primary`, `btn-secondary`, `card`, `panel`, `input`, `chip`, `eyebrow`…) et les composants de `components/ui.tsx` avant d'en créer de nouveaux.
- Les icônes Material Symbols forcent `display:inline-block`. Pour les afficher ou les masquer, les envelopper dans un `<span>`.
- Interface mobile d'abord et accessible : libellés de formulaire, contrastes AA, focus visible, pas d'information portée par la couleur seule.
- Ne pas lier d'images `lh3.googleusercontent.com` : elles exigent une connexion Google. Mettre les images dans `public/images/`.

## Sécurité

- **Ne jamais commiter `.env`** ni aucun identifiant. Seul `.env.example` (valeurs factices) est versionné.
- Requêtes SQL toujours paramétrées (`$1`, `$2`…), jamais de concaténation de valeurs utilisateur.
- Les mots de passe sont hachés avec bcrypt (10 caractères minimum). Les sessions sont stockées hachées (sha256) et la connexion est limitée en nombre d'essais.
- Les exports CSV neutralisent les formules (`=`, `+`, `-`, `@`).

## Avant de livrer

1. `npm run lint` sans erreur.
2. Tester les pages touchées avec `npm run dev` : parcours public et, si besoin, back-office avec un compte du bon rôle.
3. Si le schéma change, ajouter une nouvelle migration `db/migrations/00X_*.sql` plutôt que modifier `001_init.sql`.

## Déploiement

L'application a besoin de Node.js et d'une base PostgreSQL (Neon, Supabase, Render, VPS…). Branche de travail : `app-nextjs` (dépôt `realAronaba/elleg-tivaouane`).
