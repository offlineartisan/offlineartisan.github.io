import {AtlasPage} from '~/components/AtlasPage';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';

export function meta() {
  return pageMeta({
    title: t('atlas.meta.title'),
    description: t('atlas.meta.description'),
    path: '/atlas',
    image: {
      url: '/atlas/screenshots/002.png',
      width: 752,
      height: 346,
      alt: 'The Vowel sweep CLAP editor from GEDK Atlas.',
    },
  });
}

export default AtlasPage;
