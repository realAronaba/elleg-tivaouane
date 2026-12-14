# ËLLËG Tivaouane 2035+ — site web

Site statique construit à partir des exports Google Stitch.

## Structure
- `src/pages/<rubrique>/<Fichier>.html` : exports Stitch bruts (ne pas modifier à la main, remplacer par un nouvel export).
- `src/assets/` : logo, favicon.
- `build.mjs` : transforme les exports (CSS Tailwind compilé au lieu du CDN, vrai logo, menu mobile, liens propres `/citoyen/`, `/academy/`…).
- `DESIGN.md` : design system ËLLËG.

## Commandes
```bash
npm install
npm run build   # génère dist/
npm run serve   # aperçu local sur http://localhost:4173
```

## Mettre à jour une page depuis Stitch
```bash
node import-stitch.mjs chemin/vers/code.html   # range l'export dans la bonne rubrique
npm run build
```

## Déploiement
Dossier publié : `dist/`. Commande de build : `npm run build` (voir `netlify.toml`).
