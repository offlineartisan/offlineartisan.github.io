import styles from './ArticlesPage.module.css';

import {Link} from 'react-router';

import {ARTICLES} from '~/lib/content/articles';
import {useT} from '~/lib/i18n';

/** `/articles`: every article, newest first. */
export function ArticlesPage() {
  const t = useT();

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <h1 className={styles.heading}>{t('articles.heading')}</h1>

        <ul className={styles.list}>
          {ARTICLES.map((article) => (
            <li className={styles.item} key={article.href}>
              <time className={styles.date} dateTime={article.date}>
                {article.date}
              </time>
              <h2 className={styles.title}>
                <Link className={styles.link} to={article.href} prefetch="intent">
                  {article.title}
                </Link>
              </h2>
              <p className={styles.description}>{article.description}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
