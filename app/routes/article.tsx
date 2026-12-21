import type {Route} from './+types/article';

import {ArticlePage} from '~/components/ArticlePage';
import {loadArticlePage} from '~/lib/articles/pages.server';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

export async function loader({request}: Route.LoaderArgs) {
  return loadArticlePage(request.url);
}

export const meta: Route.MetaFunction = ({loaderData}) => {
  if (!loaderData) return [];
  const {article} = loaderData;
  const fullTitle = article.series ? `${article.series} | ${article.title}` : article.title;

  return pageMeta({
    title: t('articles.meta.articleTitle', {site: SITE.name, title: fullTitle}),
    description: article.description,
    path: article.href,
    type: 'article',
    publishedTime: article.date,
  });
};

export default function Article({loaderData}: Route.ComponentProps) {
  const {article} = loaderData;
  const fullTitle = article.series ? `${article.series} | ${article.title}` : article.title;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: fullTitle,
    description: article.description,
    datePublished: article.date,
    url: `${SITE.origin}${article.href}`,
    author: {
      '@type': 'Person',
      name: SITE.name,
      url: SITE.origin,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(articleJsonLd)}}
      />
      <ArticlePage data={loaderData} />
    </>
  );
}
