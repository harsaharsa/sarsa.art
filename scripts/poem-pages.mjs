import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';

// GitHub Pages serves static files. Preserve direct links and the React contact route.
const html = readFileSync('dist/index.html', 'utf8');
for (const file of readdirSync('src/poems/txt').filter(f => f.endsWith('.txt'))) {
  const slug = file.slice(0, -4);
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Bad poem slug');
  mkdirSync('dist/' + slug, { recursive: true });
  writeFileSync('dist/' + slug + '/index.html', html);
}
mkdirSync('dist/contact', { recursive: true });
writeFileSync('dist/contact/index.html', html);
writeFileSync('dist/.nojekyll', '');
