// Checks build/client after `react-router build` and `postbuild.mjs`, and
// fails the build when something a visitor would meet is broken:
//
//   - a link on any page to a file or page that was not built;
//   - a link to a heading its target page does not have;
//   - an article page or its `.data` file missing, or a page missing from the
//     sitemap;
//   - a code block that is not, byte for byte, the block in the markdown, or
//     a table with a different number of rows or columns;
//   - a colour of code below 4.5:1 on the code block's ground;
//   - a markdown or highlighting library in a script sent to the browser.
//
// It reads the built files and `content/`, and nothing else.
import {readFile, readdir, stat} from 'node:fs/promises';
import {join, relative, sep} from 'node:path';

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

const isFile = async (path) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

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
async function served(pathname) {
  const base = join(OUT, ...decodeURIComponent(pathname).split('/'));
  for (const candidate of [base, join(base, 'index.html'), `${base}.html`]) {
    if (await isFile(candidate)) return candidate;
  }
  return undefined;
}

const name = (file) => relative(OUT, file).split(sep).join('/');

for (const [file, page] of pages) {
  const address = '/' + name(file).replace(/(^|\/)index\.html$/, '');
  const links = [];
  for (const tag of page.tags) {
    for (const attribute of ['href', 'src']) {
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
    const pathname = path.split('?')[0];
    let target = file;
    if (pathname !== '') {
      if (!pathname.startsWith('/')) {
        problem(address, `the link "${link}" is relative. Links are written from the root.`);
        continue;
      }
      target = await served(pathname);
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

// ── A TOOL'S PAGES ────────────────────────────────────────────────────────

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

// ── ARTICLES ──────────────────────────────────────────────────────────────

function stripFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return normalized;
  const end = normalized.indexOf('\n---\n', 4);
  return end === -1 ? normalized : normalized.slice(end + 5);
}

let articlePages = 0;
let articleFiles = [];
try {
  articleFiles = (await readdir('content/articles'))
    .filter((entry) => entry.endsWith('.md'))
    .sort();
} catch {
  articleFiles = [];
}

const articlesIndex = join(OUT, 'articles', 'index.html');
if (!pages.has(articlesIndex)) {
  problem('/articles', 'the articles index page was not built.');
} else if (!(await isFile(join(OUT, 'articles.data')))) {
  problem('/articles', 'its .data file was not built. A client-side navigation would fail.');
} else if (!sitemap.includes(`<loc>${ORIGIN}/articles</loc>`)) {
  problem('/articles', 'the articles index page is not in sitemap.xml.');
}

for (const filename of articleFiles) {
  const slug = filename.slice(0, -'.md'.length);
  const address = `/articles/${slug}`;
  const file = join(OUT, 'articles', slug, 'index.html');
  const page = pages.get(file);
  articlePages += 1;

  if (!page) {
    problem(address, 'the article page was not built.');
    continue;
  }
  if (!(await isFile(join(OUT, 'articles', `${slug}.data`)))) {
    problem(address, 'its .data file was not built. A client-side navigation would fail.');
  }
  if (!sitemap.includes(`<loc>${ORIGIN}${address}</loc>`)) {
    problem(address, 'the article page is not in sitemap.xml.');
  }
  if (page.tags.filter((tag) => tag.name === 'h1').length !== 1) {
    problem(address, 'the article page does not have exactly one h1.');
  }

  const markdown = stripFrontmatter(await readFile(join('content', 'articles', filename), 'utf8'));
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
    `${articlePages} article${articlePages === 1 ? '' : 's'} with their .data files, code and tables as written. ` +
    `Code colours ${Math.min(...ratios).toFixed(1)}:1 or better.`,
);
