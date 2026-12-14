// Usage: node import-stitch.mjs <stitch-export.html> [...]
// Places each Stitch export under src/pages/<slug>/<File>.html, using the nav link marked aria-current.
import fs from 'node:fs';
import path from 'node:path';
for (const file of process.argv.slice(2)) {
  const html = fs.readFileSync(file, 'utf8');
  const m = html.match(/href="\.\.\/([^"/]+)\/([^"]+\.html)"\s+aria-current="page"/);
  if (!m) { console.error(`? ${file}: no current-page nav link found`); continue; }
  const dir = path.join('src/pages', m[1]);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(file, path.join(dir, m[2]));
  console.log(`${file} -> ${dir}/${m[2]}`);
}
