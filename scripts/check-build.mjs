// Checks build/client after `react-router build` and `postbuild.mjs`, and
// fails the build when something a visitor would meet is broken:
//
//   - a link on any page to a file or page that was not built;
//   - a link to a heading its target page does not have;
//   - the README or its `.data` file missing, or a page missing from the
//     sitemap;
//   - a film the homepage links but does not embed, or the Zokkos article
//     without its 13;
//   - a code block that is not, byte for byte, the block in the markdown, or
//     a table with a different number of rows or columns;
//   - a colour of code below 4.5:1 on the code block's ground;
//   - a markdown or highlighting library in a script sent to the browser.
//
// It reads the built files and `content/`, and nothing else.
import {readFile, readdir} from 'node:fs/promises';
import {dirname, join, relative, sep} from 'node:path';

const OUT = 'build/client';
const ORIGIN = 'https://offlineartisan.com';
const problems = [];
const problem = (where, what) => problems.push(`${where}: ${what}`);

async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(path)));
    else found.push(path);
  }
  return found;
}

const ENTITIES = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0'};
const unescape = (text) =>
  text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, name) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? whole;
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return String.fromCodePoint(code);
  });

const withoutScripts = (html) =>
  html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');

/** Every start tag in a document, with its attributes. Quotes are honoured. */
function tags(html) {
  const found = [];
  const open = /<([a-zA-Z][a-zA-Z0-9]*)/g;
  let match;
  while ((match = open.exec(html))) {
    const attributes = {};
    let at = open.lastIndex;
    for (;;) {
      while (/\s|\//.test(html[at] ?? '')) at += 1;
      if (at >= html.length || html[at] === '>') break;
      let name = '';
      while (at < html.length && !/[\s=>/]/.test(html[at])) name += html[at++];
      let value = '';
      if (html[at] === '=') {
        at += 1;
        const quote = html[at];
        if (quote === '"' || quote === "'") {
          const end = html.indexOf(quote, at + 1);
          value = html.slice(at + 1, end);
          at = end + 1;
        } else {
          while (at < html.length && !/[\s>]/.test(html[at])) value += html[at++];
        }
      }
      if (name) attributes[name.toLowerCase()] = unescape(value);
      else at += 1;
    }
    found.push({name: match[1].toLowerCase(), attributes});
    open.lastIndex = at;
  }
  return found;
}

// ── EVERY PAGE: ITS LINKS AND ITS FRAGMENTS ───────────────────────────────

const files = await walk(OUT);
const built = new Set(files);
const pages = new Map();
for (const file of files.filter((name) => name.endsWith('.html'))) {
  const html = withoutScripts(await readFile(file, 'utf8'));
  const found = tags(html);
  pages.set(file, {
    html,
    tags: found,
    ids: new Set(found.map((tag) => tag.attributes.id).filter(Boolean)),
  });
}

/** The built file an address on this site is served from. */
function served(pathname) {
  const base = join(OUT, ...decodeURIComponent(pathname).split('/'));
  for (const candidate of [base, join(base, 'index.html'), `${base}.html`]) {
    if (built.has(candidate)) return candidate;
  }
  return undefined;
}

const name = (file) => relative(OUT, file).split(sep).join('/');

for (const [file, page] of pages) {
  const address = '/' + name(file).replace(/(^|\/)index\.html$/, '');
  const links = [];
  for (const tag of page.tags) {
    for (const attribute of ['href', 'src', 'action']) {
      if (tag.attributes[attribute] !== undefined) links.push(tag.attributes[attribute]);
    }
    const role = tag.attributes.property ?? tag.attributes.name;
    if (tag.name === 'meta' && /^(og:image|og:url|twitter:image)$/.test(role ?? '')) {
      links.push(tag.attributes.content ?? '');
    }
  }

  for (const link of links) {
    const local = link.startsWith(ORIGIN) ? link.slice(ORIGIN.length) || '/' : link;
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(local)) continue;

    const [path, fragment] = local.split('#', 2);
    let pathname = path.split('?')[0];
    // The downloadable loan slip intentionally uses a sibling image.
    if (address.startsWith('/skeletons/rewind/') && address.endsWith('/skeletons.html') &&
        pathname === '003_waiting_skeleton_on_park_bench.jpg') {
      pathname = dirname(address) + '/' + pathname;
    }
    let target = file;
    if (pathname !== '') {
      if (!pathname.startsWith('/')) {
        problem(address, `the link "${link}" is relative. Links are written from the root.`);
        continue;
      }
      target = served(pathname);
      if (!target) {
        problem(address, `the link "${link}" has no built file behind it.`);
        continue;
      }
    }
    if (fragment && pages.has(target) && !pages.get(target).ids.has(decodeURIComponent(fragment))) {
      problem(address, `the link "${link}" names an id that ${name(target)} does not have.`);
    }
  }
}

/** The fenced code blocks and the tables of a markdown file, as written. */
function scanMarkdown(markdown) {
  const lines = markdown.split('\n');
  const fences = [];
  const tables = [];
  const cells = (line) =>
    line
      .trim()
      .replace(/^\|/, '')
      .replace(/(?<!\\)\|$/, '')
      .split(/(?<!\\)\|/).length;
  const delimiter = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

  for (let at = 0; at < lines.length; at += 1) {
    const fence = /^( {0,3})(`{3,}|~{3,})/.exec(lines[at]);
    if (fence) {
      const [, indent, marks] = fence;
      const close = new RegExp(`^ {0,3}${marks[0]}{${marks.length},}\\s*$`);
      const body = [];
      for (at += 1; at < lines.length && !close.test(lines[at]); at += 1) {
        body.push(lines[at].replace(new RegExp(`^ {0,${indent.length}}`), ''));
      }
      fences.push(body.join('\n'));
      continue;
    }
    if (lines[at].includes('|') && delimiter.test(lines[at + 1] ?? '') && lines[at + 1].includes('-')) {
      const columns = cells(lines[at]);
      let rows = 1;
      for (at += 2; at < lines.length && lines[at].trim() !== ''; at += 1) rows += 1;
      tables.push({columns, rows});
    }
  }
  return {fences, tables};
}

const text = (html) => unescape(html.replace(/<[^>]*>/g, ''));
const sitemap = await readFile(join(OUT, 'sitemap.xml'), 'utf8');

const maze = [...pages.keys()].filter(file => name(file).startsWith('skeletons/rewind/'));
if (maze.length !== 632 || Math.max(...maze.map(file => name(file).split('/').length)) !== 603) {
  problem('/skeletons/rewind/', 'expected 632 HTML files and 600 nested rooms.');
}
if (sitemap.includes('/skeletons/rewind/')) problem('/sitemap.xml', 'hidden rooms listed.');

for (const address of ['/', '/articles', '/articles/benchmarks', '/articles/zokkos', '/atlas', '/contact']) {
  if (!pages.has(join(OUT, address, 'index.html'))) problem(address, 'page missing.');
  if (!sitemap.includes(`<loc>${ORIGIN}${address}</loc>`)) problem(address, 'missing from sitemap.');
}

// Every Atlas release must provide the suite and both formats of each device.
const atlas = pages.get(join(OUT, 'atlas/index.html'));
if (atlas) {
  const catalog = JSON.parse(await readFile('app/lib/content/atlas.json', 'utf8'));
  const names = new Set(catalog.map(plugin => plugin.package));
  const links = new Set(atlas.tags.map(tag => tag.attributes.href).filter(href =>
    href?.startsWith('https://github.com/offlineartisan/') && href.includes('/releases/download/')));
  const versions = new Set([...links].map(href => href.split('/releases/download/')[1].split('/')[0]));
  if (names.size !== 150 || versions.size !== 1 || links.size !== 602) {
    problem('/atlas', 'expected 150 plugins and 602 downloads for one version.');
  }
  const [version] = versions;
  for (const slug of ['gedk-atlas', ...names]) {
    const base = `https://github.com/offlineartisan/${slug}/releases/download/${version}`;
    for (const target of ['linux-x86_64', 'macos-arm64']) {
      for (const format of slug === 'gedk-atlas' ? ['vst3'] : ['vst3', 'clap']) {
        const file = `${slug}-${target}.${format}.tar.gz`;
        if (!links.has(`${base}/${file}`)) problem('/atlas', `missing download for ${file}`);
      }
    }
  }
}

// The download should reproduce the four means in the static article.
const report = pages.get(join(OUT, 'articles/benchmarks/index.html'));
if (report) {
  const address = '/articles/benchmarks';
  const link = report.tags.find(tag => tag.attributes.download === 'rattlecage-benchmarks.json');
  const file = link && served(link.attributes.href);
  if (!file) {
    problem(address, 'missing benchmark download.');
  } else {
    const snapshot = JSON.parse(await readFile(file, 'utf8'));
    const sizes = {'perf-ninja-rs': 13, 'perf-ninja': 10, AlgoTune: 12, 'PIE-Perf': 10};
    for (const [suite, count] of Object.entries(sizes)) {
      const rows = snapshot.timings[suite] ?? [];
      const ratios = rows.map(row => row.baselineMs / row.rattlecageMs);
      const mean = Math.exp(ratios.reduce((sum, n) => sum + Math.log(n), 0) / count);
      if (rows.length !== count || new Set(rows.map(row => row.task)).size !== count ||
          ratios.some((n, i) => !Number.isFinite(n) || n <= 0 || n > ratios[i - 1]) ||
          !report.html.includes(mean.toFixed(2) + '×')) {
        problem(address, `invalid timings, order or displayed mean for ${suite}.`);
      }
    }
    const passes = snapshot.veriContestLiteFirstPassByAttempt;
    if (passes[0] !== 176 || passes.reduce((total, n) => total + n, 0) !== 300 ||
        snapshot.verusBench.solved !== 150 || snapshot.verusBench.strictSolved !== 149 ||
        snapshot.patchSpeedups.length !== 5 ||
        snapshot.patchSpeedups.filter(p => p.rattlecage > p.human).length !== 4) {
      problem(address, 'proof or patch totals disagree with the article.');
    }
  }
}

// ── THE ZOKKOS ARTICLE ────────────────────────────────────────────────────

/** The YouTube ids a page embeds, in order. */
const films = (page) =>
  page.tags
    .filter((tag) => tag.name === 'iframe')
    .map((tag) => /^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})\?/.exec(tag.attributes.src ?? '')?.[1])
    .filter(Boolean);

const zokkos = pages.get(join(OUT, 'articles/zokkos/index.html'));
if (zokkos) {
  const embedded = films(zokkos);
  if (embedded.length !== 13 || new Set(embedded).size !== 13) {
    problem('/articles/zokkos', `expected 13 different films, found ${new Set(embedded).size} in ${embedded.length} embeds.`);
  }
}

// ── HOMEPAGE README ────────────────────────────────────────────────────────

const address = '/';
const page = pages.get(join(OUT, 'index.html'));
if (page) {
  if (!built.has(join(OUT, '_root.data'))) {
    problem(address, 'missing _root.data for client navigation.');
  }
  if (page.tags.filter((tag) => tag.name === 'h1').length !== 1 || !page.ids.has('rattlecage')) {
    problem(address, 'expected the rattlecage README title.');
  }
  if (!page.ids.has('some-stuff-it-did')) problem(address, 'the upstream results are missing.');

  const markdown = await readFile('content/rattlecage.md', 'utf8');
  const linked = [...markdown.matchAll(/^\[[^\]]+\]\(https:\/\/youtu\.be\/([\w-]{11})\)$/gm)].map((m) => m[1]);
  if (linked.length === 0 || linked.join() !== films(page).join()) {
    problem(address, `the markdown links the films "${linked}", and the page embeds "${films(page)}".`);
  }

  const written = scanMarkdown(markdown);

  const blocks = [...page.html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g)].map((m) => text(m[1]));
  if (blocks.length !== written.fences.length) {
    problem(address, `${blocks.length} code blocks, and the markdown has ${written.fences.length}.`);
  }
  written.fences.forEach((fence, at) => {
    if (blocks[at] !== undefined && blocks[at] !== fence) {
      problem(address, `code block ${at + 1} is not the markdown's, byte for byte.`);
    }
  });

  const tables = [...page.html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/g)].map((m) => {
    const rows = m[1].match(/<tr\b/g)?.length ?? 0;
    const cellCount = m[1].match(/<t[hd]\b/g)?.length ?? 0;
    return {rows, cellCount};
  });
  if (tables.length !== written.tables.length) {
    problem(address, `${tables.length} tables, and the markdown has ${written.tables.length}.`);
  }
  written.tables.forEach((table, at) => {
    const built = tables[at];
    if (!built) return;
    if (built.rows !== table.rows || built.cellCount !== table.rows * table.columns) {
      problem(
        address,
        `table ${at + 1} has ${built.rows} rows and ${built.cellCount} cells; ` +
          `the markdown has ${table.rows} rows of ${table.columns}.`,
      );
    }
  });
}

// ── THE COLOURS OF CODE ───────────────────────────────────────────────────

const declared = new Map();
for (const file of files.filter((path) => path.endsWith('.css'))) {
  const css = await readFile(file, 'utf8');
  for (const [, property, value] of css.matchAll(/(--(?:code|tx)-[a-z-]+)\s*:\s*([^;}]+)/g)) {
    declared.set(property, value.trim());
  }
}

function colour(property, seen = new Set()) {
  const value = declared.get(property);
  if (value === undefined || seen.has(property)) return undefined;
  const reference = /^var\((--[a-z-]+)\)$/.exec(value);
  if (reference) return colour(reference[1], seen.add(property));
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value)?.[1];
  if (!hex) return undefined;
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
  return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16));
}

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((channel) => {
    const unit = channel / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ground = colour('--code-ground');
const inks = [...declared.keys()].filter(
  (property) => property.startsWith('--code-') && property !== '--code-ground',
);
const ratios = [];
if (!ground || inks.length < 8) {
  problem('stylesheet', 'the colours of code (--code-*) were not found in the built CSS.');
} else {
  for (const property of inks) {
    const ink = colour(property);
    if (!ink) {
      problem('stylesheet', `${property} is not a colour this check can read.`);
      continue;
    }
    const [light, dark] = [luminance(ink), luminance(ground)].sort((a, b) => b - a);
    const ratio = (light + 0.05) / (dark + 0.05);
    ratios.push(ratio);
    if (ratio < 4.5) {
      problem('stylesheet', `${property} is ${ratio.toFixed(2)}:1 on the code block's ground.`);
    }
  }
}

// ── WHAT IS SENT TO THE BROWSER ───────────────────────────────────────────

const LIBRARIES = /micromark|mdast|hast-util|shiki|oniguruma|parse5|github-slugger/i;
for (const file of files.filter((path) => path.endsWith('.js'))) {
  const found = LIBRARIES.exec(await readFile(file, 'utf8'));
  if (found) {
    problem(name(file), `"${found[0]}" is in a script sent to the browser. Markdown is rendered at build time.`);
  }
}

if (problems.length > 0) {
  console.error(`check-build: ${problems.length} problem${problems.length === 1 ? '' : 's'}.`);
  for (const line of problems) console.error(`  ${line}`);
  process.exit(1);
}

console.log(
  `check-build: ${pages.size} pages, every link and fragment resolves. ` +
    'README code and tables as written. ' +
    `Code colours ${Math.min(...ratios).toFixed(1)}:1 or better.`,
);
