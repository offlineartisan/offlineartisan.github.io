// Finishes build/client for GitHub Pages after `react-router build`.
import {copyFile, readdir, writeFile} from 'node:fs/promises';
import {join, relative, sep} from 'node:path';
import {printRewind} from './rewind.mjs';

const OUT = 'build/client';
const ORIGIN = 'https://offlineartisan.com';

// GitHub Pages serves /404.html, with a 404 status, for any path it has no
// file for. The splat route is prerendered at /404 for exactly this.
await copyFile(join(OUT, '404/index.html'), join(OUT, '404.html'));

// Without this, Pages runs the output through Jekyll, which drops every file
// and folder whose name starts with an underscore.
await writeFile(join(OUT, '.nojekyll'), '');

// The sitemap is every prerendered page except the 404.
async function pages(dir) {
  const found = [];
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await pages(path)));
    else if (entry.name === 'index.html') found.push(path);
  }
  return found;
}

const paths = (await pages(OUT))
  .map((file) => '/' + relative(OUT, file).split(sep).slice(0, -1).join('/'))
  .filter((path) => path !== '/404')
  .sort();

await writeFile(
  join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((path) => `  <url><loc>${ORIGIN}${path}</loc></url>\n`).join('') +
    '</urlset>\n',
);

console.log(`postbuild: 404.html, .nojekyll, sitemap.xml (${paths.length} pages)`);

// Keep the hidden archive out of the public sitemap.
await printRewind(OUT);
