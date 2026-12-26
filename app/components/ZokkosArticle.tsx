'use client';

import styles from './ZokkosArticle.module.css';

import {Link} from 'react-router';

import {ZOKKOS_ARTICLE as article} from '~/lib/content/articles';
import {GIFTS, INTRO, SCOPE} from '~/lib/content/zokkos';
import type {Gift, Kernel} from '~/lib/content/zokkos';
import {useT} from '~/lib/i18n';
import {youtubeEmbed} from '~/lib/youtube';

/** The Zokkos article: for each library, its benchmarks, its film and the film explained. */
export function ZokkosArticle() {
  const t = useT();

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <header className={styles.panel}>
          <Link className={styles.back} to="/articles" prefetch="intent">
            <span aria-hidden="true">⭠</span> {t('articles.back')}
          </Link>
          <h1 className={styles.title}>{article.title}</h1>
          <p className={styles.date}>
            {t('articles.published')} <time dateTime={article.date}>{article.date}</time>
          </p>
          {INTRO.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          <h2 className={styles.subheading} id="scope">
            {SCOPE.heading}
          </h2>
          <dl className={styles.scope}>
            {SCOPE.items.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </header>

        <nav className={styles.panel} aria-labelledby="gifts">
          <h2 className={styles.heading} id="gifts">
            {t('articles.index.heading')}
          </h2>
          <p className={styles.note}>{t('articles.index.note')}</p>
          <ol className={styles.index}>
            {GIFTS.map((gift) => (
              <li key={gift.id}>
                <a className={styles.indexLink} href={`#${gift.id}`}>
                  {gift.name}
                </a>
                <span className={styles.indexWhat}>{gift.what}</span>
                <Best gift={gift} />
              </li>
            ))}
          </ol>
        </nav>

        {GIFTS.map((gift, at) => (
          <GiftSection gift={gift} number={at + 1} key={gift.id} />
        ))}
      </main>
    </div>
  );
}

function GiftSection({gift, number}: {gift: Gift; number: number}) {
  return (
    <section className={styles.panel} aria-labelledby={gift.id}>
      <h2 className={styles.heading} id={gift.id}>
        <span className={styles.number}>{number}.</span> {gift.name}
        <span className={styles.what}>{gift.what}</span>
      </h2>
      <Benchmarks gift={gift} />
      <Film film={gift.film} />
      {gift.explained.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </section>
  );
}

// ── BENCHMARKS ────────────────────────────────────────────────────────────

type Arm = 'cpp' | 'rattle' | 'zokkos';

/** An arm's times, fastest first. Empty when it was not measured. */
function times(kernel: Kernel, arm: Arm): readonly number[] {
  const value = kernel[arm];
  if (value === undefined) return [];
  return typeof value === 'number' ? [value] : value;
}

/** `0.4` as `0.400` and `2.7` as `2.70`: the zeros were measured. */
function nanoseconds(time: number) {
  const digits = String(time).split('.')[1]?.length ?? 0;
  return time.toFixed(Math.max(digits, time < 1 ? 3 : 2));
}

/** One ratio, or a range written low to high. */
function speedup(...ratios: number[]) {
  const shown = ratios
    .sort((a, b) => a - b)
    .map((ratio) => (ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(2)));
  return `${shown.join('–')}×`;
}

/** The largest gain in a library, whichever of the two versions made it. */
function Best({gift}: {gift: Gift}) {
  const t = useT();
  let best: {ratio: number; name: string} | undefined;
  for (const kernel of gift.kernels) {
    if (kernel.cpp === undefined) continue;
    const ratio = kernel.cpp / Math.min(...times(kernel, 'rattle'), ...times(kernel, 'zokkos'));
    if (!best || ratio > best.ratio) best = {ratio, name: kernel.name};
  }
  return (
    <span className={styles.indexBest}>
      {best ? (
        <>
          <strong>{speedup(best.ratio)}</strong> {best.name}
        </>
      ) : (
        t('articles.index.none')
      )}
    </span>
  );
}

/*
  The `role`s restate what the elements already are. On a phone the rows are
  laid out as grids, and a browser stops treating a table as one when its
  `display` changes.
*/
function Benchmarks({gift}: {gift: Gift}) {
  const t = useT();
  const compared = gift.kernels.some((kernel) => kernel.cpp !== undefined);
  const arms: readonly Arm[] = compared ? ['cpp', 'rattle', 'zokkos'] : ['zokkos'];

  return (
    <div className={styles.bench}>
      <table role="table" data-arms={arms.length}>
        <caption className={styles.hidden}>
          {t('articles.bench.caption', {name: gift.name})}
        </caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">
              {t('articles.bench.kernel')}
            </th>
            {arms.map((arm) => (
              <th role="columnheader" scope="col" data-arm={arm} key={arm}>
                {t(`articles.bench.${arm}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {gift.kernels.map((kernel) => (
            <tr role="row" key={kernel.name}>
              <th role="rowheader" scope="row">
                {kernel.name}
                <span className={styles.unit}>{t('articles.bench.unit', {per: kernel.per})}</span>
              </th>
              {arms.map((arm) => (
                <Time kernel={kernel} arm={arm} bar={compared} key={arm} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {compared ? <p className={styles.note}>{t('articles.bench.note')}</p> : null}
    </div>
  );
}

function Time({kernel, arm, bar}: {kernel: Kernel; arm: Arm; bar: boolean}) {
  const t = useT();
  const own = times(kernel, arm);
  const slowest = Math.max(
    ...times(kernel, 'cpp'),
    ...times(kernel, 'rattle'),
    ...times(kernel, 'zokkos'),
  );
  const {cpp} = kernel;

  return (
    <td role="cell" data-arm={arm} data-label={t(`articles.bench.${arm}`).split(' ')[0]}>
      <span className={styles.time}>{own.map(nanoseconds).join('–')}</span>
      {cpp !== undefined && arm !== 'cpp' ? (
        <span className={styles.ratio}>{speedup(...own.map((time) => cpp / time))}</span>
      ) : null}
      {bar ? (
        <span
          className={styles.bar}
          style={{width: `${(Math.max(...own) / slowest) * 100}%`}}
          aria-hidden="true"
        />
      ) : null}
    </td>
  );
}

// ── FILMS ─────────────────────────────────────────────────────────────────

function Film({film}: {film: Gift['film']}) {
  return <iframe className={styles.film} {...youtubeEmbed(film.youtube, film.title)} />;
}
