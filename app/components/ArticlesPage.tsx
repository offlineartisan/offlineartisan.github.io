'use client';

import styles from './ArticlesPage.module.css';

import {Link} from 'react-router';

import type {ArticlesIndexData, ArticleSummary} from '~/lib/articles/types';
import {useT} from '~/lib/i18n';

/**
 * Articles index page: editorial list on opaque panels over `LimboMosh`.
 */
export function ArticlesPage({data}: {data: ArticlesIndexData}) {
  const t = useT();
  const {articles} = data;

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <section className={styles.hero} aria-labelledby="articles-statement">
          <h1 className={styles.statement} id="articles-statement">
            {t('articles.index.statement')}
          </h1>

          <div className={styles.heroFoot}>
            <p className={styles.standing}>{t('articles.index.standing')}</p>
            <p className={styles.count}>{t('articles.index.count', {count: articles.length})}</p>
          </div>
        </section>

        {articles.length > 0 ? (
          <ul className={styles.list} aria-labelledby="articles-statement">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </ul>
        ) : (
          <section className={styles.empty}>
            <p className={styles.standing}>{t('articles.index.empty')}</p>
          </section>
        )}
      </main>
    </div>
  );
}

function ArticleCard({article}: {article: ArticleSummary}) {
  const t = useT();

  return (
    <li className={styles.item}>
      <div className={styles.aside}>
        <time className={styles.date} dateTime={article.date}>
          {article.date}
        </time>
        <span className={styles.readTime}>
          {t('articles.readTime', {minutes: article.readingMinutes})}
        </span>
      </div>

      <div className={styles.body}>
        {article.series ? <p className={styles.series}>{article.series}</p> : null}

        <h2 className={styles.title}>
          <Link className={styles.name} to={article.href} prefetch="intent">
            {article.title}
            <span className={styles.readCue}>
              {' '}
              {t('articles.read')}
              <span className={styles.readArrow} aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        </h2>

        <p className={styles.summary}>{article.description}</p>

        {article.tags.length > 0 ? (
          <p className={styles.tags}>{article.tags.join(' · ')}</p>
        ) : null}
      </div>
    </li>
  );
}
