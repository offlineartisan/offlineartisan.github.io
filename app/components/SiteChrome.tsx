'use client';

import styles from './SiteChrome.module.css';

import {Link, useLocation} from 'react-router';

import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';

/** Site header: wordmark and primary navigation. */
export function SiteChrome() {
  const t = useT();
  const site = useSite();
  const {pathname} = useLocation();

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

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
          className={isCurrent('/articles') ? `${styles.link} ${styles.linkCurrent}` : styles.link}
          aria-current={isCurrent('/articles') ? 'page' : undefined}
        >
          {t('common.chrome.articles')}
        </Link>
        <Link
          to="/atlas"
          prefetch="intent"
          className={isCurrent('/atlas') ? `${styles.link} ${styles.linkCurrent}` : styles.link}
          aria-current={isCurrent('/atlas') ? 'page' : undefined}
        >
          {t('common.chrome.atlas')}
        </Link>
        <Link
          to="/contact"
          prefetch="intent"
          className={isCurrent('/contact') ? `${styles.link} ${styles.linkCurrent}` : styles.link}
          aria-current={isCurrent('/contact') ? 'page' : undefined}
        >
          {t('common.chrome.contact')}
        </Link>
        {site.kofiUrl ? (
          <a className={styles.link} href={site.kofiUrl} rel="me noopener">
            {t('common.chrome.kofi')}
          </a>
        ) : null}
        {site.instagramUrl ? (
          <a className={styles.link} href={site.instagramUrl} rel="me noopener">
            {t('common.chrome.instagram')}
          </a>
        ) : null}
      </nav>
    </header>
  );
}
