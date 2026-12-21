'use client';

import styles from './ArticlePage.module.css';

import * as React from 'react';
import {Link, useNavigate} from 'react-router';

import type {ArticleLink, ArticlePageData} from '~/lib/articles/types';
import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';

/**
 * Single article page: prerendered Markdown HTML with editorial header,
 * metadata rail, optional in-page section links, and prev/next navigation.
 */
export function ArticlePage({data}: {data: ArticlePageData}) {
  const t = useT();
  const site = useSite();
  const navigate = useNavigate();
  const {article, articles, previous, next} = data;
  const sections = article.sections.length > 1 ? article.sections : [];
  const hasSiblings = articles.length > 1;

  // Route same-origin article links through React Router without full reloads.
  function onArticleClick(event: React.MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element).closest('a');
    if (!anchor || !event.currentTarget.contains(anchor)) return;
    const href = anchor.getAttribute('href') ?? '';
    if (!href.startsWith('/') || href.startsWith('//')) return;
    if (anchor.target && anchor.target !== '_self') return;
    event.preventDefault();
    navigate(href);
  }

  return (
    <div className={styles.root} data-article-slug={article.slug}>
      <div className={styles.side}>
        <Link className={styles.back} to="/articles" prefetch="intent">
          <span aria-hidden="true">⭠</span> {t('articles.backToIndex')}
        </Link>

        {hasSiblings ? (
          <details className={styles.drawer} key={article.href}>
            <summary className={styles.drawerSummary}>
              <span>{t('articles.moreArticles')}</span>
            </summary>
            <nav className={styles.drawerBody} aria-label={t('articles.moreArticles')}>
              <ArticleIndexList articles={articles} currentHref={article.href} />
            </nav>
          </details>
        ) : null}

        <aside className={styles.rail} aria-label={t('articles.detailsLabel')}>
          <div className={styles.railPanel}>
            <p className={styles.railHead}>{t('articles.detailsHeading')}</p>
            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>{t('articles.published')}</dt>
                <dd className={styles.factValue}>
                  <time dateTime={article.date}>{article.date}</time>
                </dd>
              </div>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>{t('articles.length')}</dt>
                <dd className={styles.factValue}>
                  {t('articles.readTime', {minutes: article.readingMinutes})}
                </dd>
              </div>
              {article.series ? (
                <div className={styles.fact}>
                  <dt className={styles.factLabel}>{t('articles.series')}</dt>
                  <dd className={styles.factValue}>{article.series}</dd>
                </div>
              ) : null}
              {article.tags.length > 0 ? (
                <div className={styles.fact}>
                  <dt className={styles.factLabel}>{t('articles.topics')}</dt>
                  <dd className={styles.factValue}>{article.tags.join(' · ')}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {hasSiblings ? (
            <nav className={styles.railPanel} aria-label={t('articles.moreArticles')}>
              <p className={styles.railHead}>{t('articles.moreArticles')}</p>
              <div className={styles.railScroll}>
                <ArticleIndexList articles={articles} currentHref={article.href} />
              </div>
            </nav>
          ) : null}
        </aside>
      </div>

      <main className={styles.main} id="content">
        {sections.length > 0 ? (
          <details className={`${styles.drawer} ${styles.sectionsDrawer}`} key={article.href}>
            <summary className={styles.drawerSummary}>
              <span>{t('articles.onThisPage')}</span>
            </summary>
            <nav className={styles.drawerBody} aria-label={t('articles.onThisPage')}>
              <Sections sections={sections} />
            </nav>
          </details>
        ) : null}

        <article className={styles.panel}>
          <header className={styles.header}>
            {article.series ? <p className={styles.series}>{article.series}</p> : null}
            <h1 className={styles.title}>{article.title}</h1>
            <p className={styles.meta}>
              <time dateTime={article.date}>{article.date}</time>
              <span aria-hidden="true"> · </span>
              <span>{t('articles.readTime', {minutes: article.readingMinutes})}</span>
              {article.tags.length > 0 ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className={styles.metaTags}>{article.tags.join(' · ')}</span>
                </>
              ) : null}
            </p>
          </header>

          <div
            className={styles.prose}
            onClick={onArticleClick}
            dangerouslySetInnerHTML={{__html: article.html}}
          />

          <p className={styles.colophon}>
            {t('articles.byline', {author: site.name})}{' '}
            <Link className={styles.colophonLink} to="/about" prefetch="intent">
              {t('common.chrome.about')}
            </Link>
            <span aria-hidden="true"> · </span>
            <Link className={styles.colophonLink} to="/contact" prefetch="intent">
              {t('common.chrome.contact')}
            </Link>
          </p>
        </article>

        {previous || next ? (
          <nav className={styles.pager} aria-label={t('articles.pager')}>
            {previous ? (
              <Link className={styles.pagerLink} to={previous.href} rel="prev" prefetch="intent">
                <span className={styles.pagerLabel}>
                  <span aria-hidden="true">⭠</span> {t('articles.older')}
                </span>
                <span className={styles.pagerTitle}>{previous.title}</span>
              </Link>
            ) : null}
            {next ? (
              <Link
                className={`${styles.pagerLink} ${styles.pagerNext}`}
                to={next.href}
                rel="next"
                prefetch="intent"
              >
                <span className={styles.pagerLabel}>
                  {t('articles.newer')} <span aria-hidden="true">⭢</span>
                </span>
                <span className={styles.pagerTitle}>{next.title}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}
      </main>

      {sections.length > 0 ? (
        <aside className={styles.sectionsRail}>
          <nav className={styles.railPanel} aria-label={t('articles.onThisPage')}>
            <p className={styles.railHead}>{t('articles.onThisPage')}</p>
            <div className={styles.railScroll}>
              <Sections sections={sections} />
            </div>
          </nav>
        </aside>
      ) : null}
    </div>
  );
}

function ArticleIndexList({
  articles,
  currentHref,
}: {
  articles: ArticleLink[];
  currentHref: string;
}) {
  return (
    <ul className={styles.chapters}>
      {articles.map((item) => (
        <li className={styles.chapter} key={item.href}>
          <Link
            className={styles.chapterLink}
            to={item.href}
            prefetch="intent"
            aria-current={item.href === currentHref ? 'page' : undefined}
          >
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Sections({sections}: {sections: ArticlePageData['article']['sections']}) {
  return (
    <ul className={styles.chapters}>
      {sections.map((section) => (
        <li className={styles.chapter} key={section.id}>
          <a className={styles.chapterLink} href={`#${section.id}`}>
            {section.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
