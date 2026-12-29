import {BenchmarkArticle} from '~/components/BenchmarkArticle';
import {BENCHMARKS_ARTICLE as article} from '~/lib/content/articles';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';

export function meta() {
  return pageMeta({
    title: t('articles.meta.articleTitle', {title: article.title}),
    description: article.description,
    path: article.href,
    type: 'article',
    publishedTime: article.date,
    image: {
      url: '/articles/benchmarks/share.png',
      width: 1200,
      height: 630,
      alt: 'Runtime savings across 13 Rust labs with a geometric mean speedup of 6.16×.',
    },
  });
}

export default BenchmarkArticle;
