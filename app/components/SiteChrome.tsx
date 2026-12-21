'use client';

import styles from './SiteChrome.module.css';

import {Link, useLocation, useMatches} from 'react-router';

import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';

/** Site header: wordmark and primary navigation. */
export function SiteChrome() {
  const t = useT();
  const site = useSite();
  const {pathname} = useLocation();

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // Match against route IDs rather than URL prefixes so unknown paths under `/articles` (404) stay unmarked.
  const page = pathname.replace(/\/$/, '') || '/';
  const articlesCurrent = page === '/articles';
  const matches = useMatches();
  const inArticlePages = matches.some((match) => match.id.startsWith('articles/'));

  return (
    <header className={styles.root}>
      <a className={styles.skip} href="#content">
        {t('common.chrome.skip')}
      </a>

      <Link to="/" prefetch="intent" className={styles.wordmark}>
        {site.wordmark}
      </Link>

      <nav className={styles.nav} aria-label={t('common.chrome.navLabel')}>
        <Link
          to="/articles"
          prefetch="intent"
          className={
            articlesCurrent || inArticlePages ? `${styles.link} ${styles.linkCurrent}` : styles.link
          }
          aria-current={articlesCurrent ? 'page' : inArticlePages ? 'true' : undefined}
        >
          {t('common.chrome.articles')}
        </Link>
        <Link
          to="/about"
          prefetch="intent"
          className={isCurrent('/about') ? `${styles.link} ${styles.linkCurrent}` : styles.link}
          aria-current={isCurrent('/about') ? 'page' : undefined}
        >
          {t('common.chrome.about')}
        </Link>
        <Link
          to="/contact"
          prefetch="intent"
          className={isCurrent('/contact') ? `${styles.link} ${styles.linkCurrent}` : styles.link}
          aria-current={isCurrent('/contact') ? 'page' : undefined}
        >
          {t('common.chrome.contact')}
        </Link>
        {site.instagramUrl ? (
          <a className={styles.link} href={site.instagramUrl} rel="me noopener">
            {t('common.chrome.instagram')}
          </a>
        ) : null}
      </nav>
    </header>
  );
}
