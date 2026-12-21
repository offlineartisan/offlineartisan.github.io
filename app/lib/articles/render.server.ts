import {statSync} from 'node:fs';

import {toHtml} from 'hast-util-to-html';
import {toString} from 'hast-util-to-string';
import {visit} from 'unist-util-visit';

import {
  colourCode,
  frameTables,
  indexHeadings,
  isElement,
  linkHeadings,
  markInlineCode,
  parseMarkdown,
  squash,
} from '~/lib/markdown.server';
import type {RenderLabels} from '~/lib/markdown.server';

import type {ArticleEntry} from './manifest.server';

export interface RenderedArticle {
  html: string;
  description: string;
  sections: {id: string; text: string}[];
  readingMinutes: number;
}

const WORDS_PER_MINUTE = 220;

async function renderOne(entry: ArticleEntry, labels: RenderLabels): Promise<RenderedArticle> {
  const tree = await parseMarkdown(entry.body);
  const {ids, sections, titles} = indexHeadings(tree);

  //NOTE: The article page renders its own `<h1>` from frontmatter `title` so
  //NOTE: the editorial header stays structured. Body prose starts at `<h2>`.
  if (titles.length > 0) {
    throw new Error(
      `content/articles/${entry.file} contains an H1 heading in its body. ` +
        `Put the title in frontmatter and start body sections at H2 (##).`,
    );
  }

  const problems: string[] = [];
  visit(tree, 'element', (node) => {
    if (node.tagName !== 'a') return;
    const href = String(node.properties.href ?? '');
    if (/^(https?:)?\/\//i.test(href)) {
      node.properties.rel = ['noopener'];
      return;
    }
    if (href.startsWith('#')) {
      const id = decodeURIComponent(href.slice(1));
      if (id && !ids.has(id)) {
        problems.push(`${entry.file}: the link "${href}" names a heading this article does not have.`);
      }
    }
  });

  if (problems.length > 0) {
    throw new Error(
      `articles/${entry.slug}: ${problems.length} broken link${problems.length === 1 ? '' : 's'}.\n` +
        problems.map((problem) => `  ${problem}`).join('\n'),
    );
  }

  markInlineCode(tree);
  frameTables(tree, labels);
  await colourCode(tree, labels);

  const firstParagraph = tree.children.find((node) => isElement(node, 'p'));
  const description =
    entry.description ?? (firstParagraph ? squash(toString(firstParagraph)) : entry.title);

  const words = squash(toString(tree)).split(' ').filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));

  linkHeadings(tree);

  return {
    html: toHtml(tree),
    description,
    sections,
    readingMinutes,
  };
}

const cache = new Map<string, {mtimeMs: number; result: Promise<RenderedArticle>}>();

/** Render an article once per file mtime so builds stay fast and dev reloads cleanly. */
export function renderArticle(entry: ArticleEntry, labels: RenderLabels): Promise<RenderedArticle> {
  const mtimeMs = statSync(entry.filePath).mtimeMs;
  const kept = cache.get(entry.slug);
  if (kept?.mtimeMs === mtimeMs) return kept.result;

  const result = renderOne(entry, labels);
  cache.set(entry.slug, {mtimeMs, result});
  return result;
}
