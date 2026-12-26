import {ArticlesPage} from '~/components/ArticlesPage';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';

export function meta() {
  return pageMeta({
    title: t('articles.meta.indexTitle'),
    description: t('articles.meta.indexDescription'),
    path: '/articles',
  });
}

export default ArticlesPage;
