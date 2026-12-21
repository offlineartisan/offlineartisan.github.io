import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

/**
 * Manifest of articles stored as Markdown files with frontmatter under
 * `content/articles/*.md`.
 *
 * Shared by `app/routes.ts`, `react-router.config.ts`, and the route loaders
 * so registered routes, prerendered files, and loaded content never disagree.
 *
 * NOTE: `.server`, because it reads the disk. Runs at build time and under
 * `npm run dev`, never in a browser.
 */

export interface ArticleEntry {
  slug: string;
  file: string;
  filePath: string;
  href: string;
  title: string;
  series?: string;
  date: string;
  description?: string;
  tags: string[];
  body: string;
}

const ARTICLES_DIR = join(process.cwd(), 'content', 'articles');

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Parse simple YAML frontmatter (`--- ... ---`) at the top of a Markdown file.
 * Supports string scalars, inline `[a, b]` arrays, and indented `- item` lists.
 */
export function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return {data: {}, body: normalized};
  }
  const end = normalized.indexOf('\n---\n', 4);
  if (end === -1) {
    return {data: {}, body: normalized};
  }

  const block = normalized.slice(4, end);
  const body = normalized.slice(end + 5).replace(/^\n+/, '');
  const data: Record<string, string | string[]> = {};

  let activeListKey: string | null = null;
  for (const line of block.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (activeListKey && /^\s+-\s+/.test(line)) {
      const item = unquote(line.replace(/^\s+-\s+/, ''));
      const list = data[activeListKey];
      if (Array.isArray(list) && item) list.push(item);
      continue;
    }

    activeListKey = null;
    const colon = line.indexOf(':');
    if (colon === -1) continue;

    const key = line.slice(0, colon).trim();
    const rest = line.slice(colon + 1).trim();

    if (rest === '') {
      data[key] = [];
      activeListKey = key;
    } else if (rest.startsWith('[') && rest.endsWith(']')) {
      const inner = rest.slice(1, -1).trim();
      data[key] = inner
        ? inner
            .split(',')
            .map((part) => unquote(part))
            .filter(Boolean)
        : [];
    } else {
      data[key] = unquote(rest);
    }
  }

  return {data, body};
}

/** Read all articles from `content/articles/`, sorted newest-first. */
export function articlesList(): ArticleEntry[] {
  if (!existsSync(ARTICLES_DIR)) return [];

  const entries = readdirSync(ARTICLES_DIR, {withFileTypes: true})
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry): ArticleEntry => {
      const slug = entry.name.slice(0, -'.md'.length);
      const filePath = join(ARTICLES_DIR, entry.name);
      const raw = readFileSync(filePath, 'utf8');
      const {data, body} = parseFrontmatter(raw);

      const title = typeof data.title === 'string' ? data.title.trim() : '';
      if (!title) {
        throw new Error(`content/articles/${entry.name} is missing a frontmatter "title".`);
      }

      const date = typeof data.date === 'string' ? data.date.trim() : '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new Error(
          `content/articles/${entry.name} must have a frontmatter "date" in YYYY-MM-DD format.`,
        );
      }

      const series =
        typeof data.series === 'string' && data.series.trim() ? data.series.trim() : undefined;
      const description =
        typeof data.description === 'string' && data.description.trim()
          ? data.description.trim()
          : undefined;
      const tags = Array.isArray(data.tags)
        ? data.tags
        : typeof data.tags === 'string' && data.tags.trim()
          ? data.tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [];

      return {
        slug,
        file: entry.name,
        filePath,
        href: `/articles/${slug}`,
        title,
        series,
        date,
        description,
        tags,
        body,
      };
    });

  entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return entries;
}

/** Every article URL that `react-router.config.ts` must prerender. */
export function articlePrerenderPaths(): string[] {
  return articlesList().map((entry) => entry.href);
}

/** Normalize a request pathname without trailing slashes. */
export function articleAddress(url: string): string {
  return new URL(url).pathname.replace(/\/+$/, '') || '/';
}
