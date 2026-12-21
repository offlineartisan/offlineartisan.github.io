import type {Route} from './+types/articles';

import {ArticlesPage} from '~/components/ArticlesPage';
import {loadArticlesIndex} from '~/lib/articles/pages.server';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

export async function loader() {
  return loadArticlesIndex();
}

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: t('articles.meta.indexTitle', {site: SITE.name}),
    description: t('articles.meta.indexDescription'),
    path: '/articles',
  });

export default function Articles({loaderData}: Route.ComponentProps) {
  return <ArticlesPage data={loaderData} />;
}
