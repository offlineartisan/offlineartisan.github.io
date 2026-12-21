import {t} from '~/lib/i18n';

import {articleAddress, articlesList} from './manifest.server';
import type {ArticleEntry} from './manifest.server';
import {renderArticle} from './render.server';
import type {ArticleLink, ArticlePageData, ArticlesIndexData, ArticleSummary} from './types';

function renderLabels() {
  return {
    table: (n: number) => t('articles.table', {n}),
    code: (lang: string | undefined) => (lang ? t('articles.codeIn', {lang}) : t('articles.code')),
  };
}

function toLink(entry: ArticleEntry): ArticleLink {
  return {
    slug: entry.slug,
    href: entry.href,
    title: entry.title,
    series: entry.series,
    date: entry.date,
  };
}

function notFound(): never {
  throw new Response('Not Found', {status: 404});
}

export async function loadArticlesIndex(): Promise<ArticlesIndexData> {
  const entries = articlesList();
  const labels = renderLabels();

  const articles: ArticleSummary[] = await Promise.all(
    entries.map(async (entry) => {
      const rendered = await renderArticle(entry, labels);
      return {
        ...toLink(entry),
        description: rendered.description,
        tags: entry.tags,
        readingMinutes: rendered.readingMinutes,
      };
    }),
  );

  return {articles};
}

export async function loadArticlePage(url: string): Promise<ArticlePageData> {
  const address = articleAddress(url);
  const entries = articlesList();
  const index = entries.findIndex((entry) => entry.href === address);
  if (index === -1) notFound();

  const entry = entries[index];
  const rendered = await renderArticle(entry, renderLabels());

  return {
    article: {
      slug: entry.slug,
      href: entry.href,
      title: entry.title,
      series: entry.series,
      date: entry.date,
      description: rendered.description,
      tags: entry.tags,
      readingMinutes: rendered.readingMinutes,
      html: rendered.html,
      sections: rendered.sections,
    },
    articles: entries.map(toLink),
    previous: index < entries.length - 1 ? toLink(entries[index + 1]) : null,
    next: index > 0 ? toLink(entries[index - 1]) : null,
  };
}
