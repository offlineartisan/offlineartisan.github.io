import type {Route} from './+types/home';

import styles from '~/components/HomePage.module.css';
import {renderReadme} from '~/lib/markdown.server';
import {t} from '~/lib/i18n';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

const repository = 'https://github.com/offlineartisan/rattlecage';

export async function loader() {
  return renderReadme(repository, {
    table: (n) => t('home.table', {n}),
    code: (lang) => (lang ? t('home.codeIn', {lang}) : t('home.code')),
  });
}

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

export default function Index({loaderData}: Route.ComponentProps) {
  const {html, sections} = loaderData;
  const links = sections.map(({id, text}) => (
    <a key={id} href={`#${id}`} className={styles.chapterLink}>
      {text}
    </a>
  ));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: ORGANIZATION_JSON_LD_HTML}}
      />
      <div className={styles.root}>
        <nav className={styles.side} aria-label={t('home.contents')}>
          <a className={styles.repository} href={repository}>
            {t('home.repository')} <span aria-hidden="true">↗</span>
          </a>
          <details className={styles.drawer}>
            <summary>{t('home.contents')}</summary>
            {links}
          </details>
          <div className={styles.rail}>{links}</div>
        </nav>
        <main className={styles.prose} id="content" dangerouslySetInnerHTML={{__html: html}} />
      </div>
    </>
  );
}
