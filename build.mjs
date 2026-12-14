// Builds the deployable static site in dist/ from the raw Stitch exports in src/pages/.
// Stitch exports stay untouched, so a new export can simply replace the old file.
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src/pages';
const DIST = 'dist';

// Every section of the site, in navigation order. `file` is the name Stitch uses in its links.
const SECTIONS = [
  { slug: 'accueil', file: 'Accueil.html', label: 'Accueil' },
  { slug: 'citoyen', file: 'Citoyen.html', label: 'Citoyen' },
  { slug: 'academy', file: 'Academy.html', label: 'Academy' },
  { slug: 'services', file: 'Services.html', label: 'Services' },
  { slug: 'opportunites', file: 'Opportunites.html', label: 'Opportunités' },
  { slug: 'cap-sur-demain', file: 'CapSurDemain.html', label: 'Cap sur Demain' },
];

const urlFor = (slug) => (slug === 'accueil' ? '/' : `/${slug}/`);
const outFor = (slug) => (slug === 'accueil' ? path.join(DIST, 'index.html') : path.join(DIST, slug, 'index.html'));

const HEAD_EXTRA = `
  <link rel="icon" type="image/png" href="/assets/favicon.png">
  <link rel="apple-touch-icon" href="/assets/icon-192.png">
  <meta name="theme-color" content="#004352">
  <meta property="og:site_name" content="ËLLËG Tivaouane 2035+">
  <meta property="og:image" content="/assets/logo-512.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="/assets/styles.css">`;

const LOGO = `<img src="/assets/logo-mark.png" alt="" width="40" height="40" class="w-10 h-10 rounded-md">`;

function mobileMenu(currentSlug) {
  const links = SECTIONS.map(({ slug, label }) => {
    const current = slug === currentSlug;
    return `<a href="${urlFor(slug)}"${current ? ' aria-current="page"' : ''} class="px-gutter-md py-gutter-sm rounded-md font-label text-label-lg ${
      current ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface hover:bg-light-surface-container-low'
    }">${label}</a>`;
  }).join('\n          ');
  return `
      <details class="xl:hidden group relative">
        <summary class="list-none [&::-webkit-details-marker]:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant text-light-primary cursor-pointer" aria-label="Ouvrir le menu">
          <span class="inline-flex group-open:hidden" aria-hidden="true"><span class="material-symbols-outlined">menu</span></span>
          <span class="hidden group-open:inline-flex" aria-hidden="true"><span class="material-symbols-outlined">close</span></span>
        </summary>
        <nav aria-label="Navigation principale (mobile)" class="absolute right-0 mt-gutter-sm w-64 flex flex-col gap-gutter-xs p-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg z-40">
          ${links}
        </nav>
      </details>`;
}

function rewriteLinks(html) {
  return html.replace(/href="\.\.\/([^"/]+)\/[^"/]+\.html(#[^"]*)?"/g, (_, slug, hash = '') => `href="${urlFor(slug)}${hash}"`);
}

function transform(html, slug) {
  let out = html;
  // Replace the Tailwind CDN + in-page config with the compiled stylesheet.
  out = out.replace(/\s*<script src="https:\/\/cdn\.tailwindcss\.com[^"]*"><\/script>/, '');
  out = out.replace(/\s*<script id="tailwind-config">[\s\S]*?<\/script>/, HEAD_EXTRA);
  // The icon font rule now lives in src/styles.css (inside a layer, so utilities like `hidden` still apply).
  out = out.replace(/\s*<style>\.material-symbols-outlined[^<]*<\/style>/, '');
  // Real logo instead of the "Ë" placeholder tile.
  out = out.replace(/<span class="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary font-headline text-title-md">Ë<\/span>/, LOGO);
  // Header subtitle: "Tivaouane" only (Ba, 14 déc. 2026).
  out = out.replace('text-mono-sm text-light-on-surface-variant">Tivaouane 2035+</span>', 'text-mono-sm text-light-on-surface-variant">Tivaouane</span>');
  // The desktop nav only fits on wide screens; smaller screens get a menu button.
  out = out.replace('<nav aria-label="Navigation principale" class="flex ', '<nav aria-label="Navigation principale" class="hidden xl:flex ');
  out = out.replace(/(<span data-design-text-token="label-md" class="px-gutter-sm[^"]*?)whitespace-nowrap">FR · Wolof bientôt/, '$1whitespace-nowrap hidden md:inline-flex">FR · Wolof bientôt');
  out = out.replace(/(<button data-component-id="button-secondary"[^>]*class=")inline-flex/, '$1hidden sm:inline-flex');
  out = out.replace(/(<\/nav>\s*<div class="flex items-center gap-gutter-sm shrink-0">)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/header>)/, (_, a, b, c) => a + b + mobileMenu(slug) + '\n      ' + c);
  // Stitch's fixed preview height becomes a normal full-screen layout.
  out = out.replace(/min-h-\[1024px\] flex flex-col" data-stitch-vh="[^"]*"/, 'min-h-screen flex flex-col"');
  out = removeLab(out);
  // Page names without the "ËLLËG " prefix (Ba, 14 déc. 2026): "ËLLËG Academy" -> "Academy".
  // The brand stays in the header logo and in running text.
  out = out.replace(/>(\s*)ËLLËG (?=\S)/g, '>$1');
  out = out.replace(/<title>\s*([^<—]+?)\s*—[^<]*<\/title>/, '<title>$1 — ËLLËG Tivaouane</title>');
  if (/\.\.\/lab\//.test(out)) throw new Error(`Lien restant vers le Lab (${slug})`);
  return rewriteLinks(out);
}

// The Lab section was removed from the site (Ba, 14 déc. 2026). Stitch exports still mention it,
// so its links and references are taken out here.
function removeLab(html) {
  return html
    // Nav link
    .replace(/\s*<a href="\.\.\/lab\/Lab\.html"[^>]*>\s*<span data-design-text-token="label-lg">Lab<\/span>\s*<\/a>/g, '')
    // Home: "Je veux agir" card
    .replace(/\s*<!-- 5\. Je veux agir -> Lab -->\s*<a href="\.\.\/lab\/Lab\.html"[\s\S]*?<\/a>/, '')
    .replace('Citoyen → Lab → Cap sur Demain', 'Citoyen → Cap sur Demain')
    .replace('puis rejoindre l’expérimentation sur le terrain.', 'puis imaginer avec eux l’avenir du quartier.')
    .replace('relient nos six piliers', 'relient nos cinq piliers')
    // Citoyen
    .replace('Expérimentation dans ËLLËG Lab', 'Mise en œuvre et suivi public')
    .replace('>Retenu · Lab<', '>Retenu<')
    .replace('Proposition transmise à ËLLËG Lab avec l’accord du comité de santé.', 'Proposition retenue avec l’accord du comité de santé.')
    // Cap sur Demain: bridge now points to Citoyen
    .replace('Les propositions matures peuvent être testées concrètement dans ËLLËG Lab.', 'Les propositions matures peuvent être déposées sur ËLLËG Citoyen pour un suivi transparent.')
    .replace(/<a href="\.\.\/lab\/Lab\.html"([^>]*)>(\s*)<span data-design-text-token="label-lg" class="font-label text-label-lg">Voir les actions au Lab<\/span>/,
      '<a href="../citoyen/Citoyen.html"$1>$2<span data-design-text-token="label-lg" class="font-label text-label-lg">Déposer sur Citoyen</span>');
}

function placeholder(template, section) {
  // Reuse the home page shell (header + footer) for sections whose design hasn't been delivered yet.
  const main = `<main class="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-section">
      <section class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-md items-start">
        <span class="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Bientôt disponible</span>
        <h1 class="font-display text-display-md-mobile md:text-display-md text-light-on-surface">${section.label}</h1>
        <p class="font-body text-body-lg text-light-on-surface-variant max-w-prose">Cette rubrique est en cours de préparation. Revenez bientôt.</p>
        <a href="/" class="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg">Retour à l’accueil</a>
      </section>
    </main>`;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${section.label} — ËLLËG Tivaouane</title>`)
    .replace(/<main[\s\S]*<\/main>/, main)
    .replace(/ aria-current="page" class="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap"/,
      ' class="px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-state-change"')
    .replace(new RegExp(`(<a href="\\.\\./${section.slug}/[^"]+") class="[^"]*"`), '$1 aria-current="page" class="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap"');
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
for (const f of fs.readdirSync('src/assets')) fs.copyFileSync(path.join('src/assets', f), path.join(DIST, 'assets', f));

const homeSrc = fs.readFileSync(path.join(SRC, 'accueil', 'Accueil.html'), 'utf8');
for (const section of SECTIONS) {
  const srcFile = path.join(SRC, section.slug, section.file);
  const exists = fs.existsSync(srcFile);
  const raw = exists ? fs.readFileSync(srcFile, 'utf8') : placeholder(homeSrc, section);
  const out = outFor(section.slug);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, transform(raw, section.slug));
  console.log(`${exists ? 'page       ' : 'placeholder'} ${urlFor(section.slug)}`);
}
fs.writeFileSync(path.join(DIST, '404.html'), transform(placeholder(homeSrc, { slug: '', label: 'Page introuvable' }), '')
  .replace('Cette rubrique est en cours de préparation. Revenez bientôt.', 'Cette page n’existe pas ou a été déplacée.')
  .replace('Bientôt disponible', 'Erreur 404'));
