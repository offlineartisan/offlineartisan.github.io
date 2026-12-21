import type {Route} from './+types/home';

import {HomePage} from '~/components/HomePage';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: t('home.meta.title'),
    description: t('home.meta.description'),
    path: '/',
  });

const ORGANIZATION_JSON_LD_HTML = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  email: SITE.contactEmail,
  description: SITE.description,
});

export default function Index() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: ORGANIZATION_JSON_LD_HTML}}
      />
      <HomePage />
    </>
  );
}
