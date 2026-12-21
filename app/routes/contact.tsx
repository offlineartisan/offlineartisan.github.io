import ContactPage from '~/kit/ContactPage';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';

export function meta() {
  return pageMeta({
    title: t('contact.meta.title'),
    description: t('contact.meta.description'),
    path: '/contact',
  });
}

export default ContactPage;
