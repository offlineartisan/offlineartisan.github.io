import {ZokkosArticle} from '~/components/ZokkosArticle';
import {ZOKKOS_ARTICLE as article} from '~/lib/content/articles';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

export function meta() {
  return pageMeta({
    title: t('articles.meta.articleTitle', {title: article.title}),
    description: article.description,
    path: article.href,
    type: 'article',
    publishedTime: article.date,
    image: {
      url: '/articles/zokkos/share.jpg',
      width: 1200,
      height: 630,
      alt: 'Bar chart of Zokkos math functions running up to 28.9 times faster than the C++ in Kokkos.',
    },
  });
}

const ARTICLE_JSON_LD_HTML = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.title,
  description: article.description,
  datePublished: article.date,
  url: `${SITE.origin}${article.href}`,
  author: {'@type': 'Person', name: SITE.name, url: SITE.origin},
});

export default function Zokkos() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: ARTICLE_JSON_LD_HTML}}
      />
      <ZokkosArticle />
    </>
  );
}
