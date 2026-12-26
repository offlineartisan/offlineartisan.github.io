'use client';

import styles from './ZokkosArticle.module.css';

import {Link} from 'react-router';

import {ZOKKOS_ARTICLE as article} from '~/lib/content/articles';
import {GIFTS, INTRO} from '~/lib/content/zokkos';
import type {Gift, Kernel} from '~/lib/content/zokkos';
import {useT} from '~/lib/i18n';
import {youtubeEmbed} from '~/lib/youtube';

/** The Zokkos article: for each library, what it is used for, its benchmarks and its film. */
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
        </header>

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
      </h2>
      <p className={styles.what}>{gift.what}</p>
      <Benchmarks gift={gift} />
      <Film film={gift.film} />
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
    .map((ratio) => (ratio >= 10 ? ratio.toFixed(1) : ratio.toFixed(2)));
  return `${shown.join('–')}×`;
}

function formatTimes(kernel: Kernel, arm: Arm) {
  return times(kernel, arm).map(nanoseconds).join('–');
}

function Benchmarks({gift}: {gift: Gift}) {
  const t = useT();
  if (gift.comparison) {
    const {comparison} = gift;
    return (
      <div className={styles.bench}>
        <div className={styles.frame}>
          <table>
            <caption className={styles.hidden}>
              {t('articles.bench.caption', {name: gift.name})}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t('articles.bench.workload')}</th>
                <th scope="col">{t('articles.bench.platform')}</th>
                <th scope="col">{t('articles.bench.unit')}</th>
                <th scope="col" data-num="">
                  {comparison.baselineLabel}
                </th>
                <th scope="col" data-num="">
                  {comparison.candidateLabel}
                </th>
                <th scope="col" data-num="">
                  {comparison.deltaLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={`${row.platform}-${row.name}`}>
                  <th scope="row">{row.name}</th>
                  <td className={styles.unit}>{row.platform}</td>
                  <td className={styles.unit}>{row.unit}</td>
                  <td data-num="">{row.baseline}</td>
                  <td data-num="">{row.candidate}</td>
                  <td data-num="" className={row.better ? styles.faster : styles.slower}>
                    {row.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>{comparison.note}</p>
      </div>
    );
  }

  const kernels = gift.kernels ?? [];
  const compared = kernels.some((kernel) => kernel.cpp !== undefined);

  return (
    <div className={styles.bench}>
      <div className={styles.frame}>
        <table>
          <caption className={styles.hidden}>
            {t('articles.bench.caption', {name: gift.name})}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t('articles.bench.kernel')}</th>
              <th scope="col">{t('articles.bench.unit')}</th>
              {compared ? (
                <>
                  <th scope="col" data-num="">
                    {t('articles.bench.cpp')}
                  </th>
                  <th scope="col" data-num="">
                    {t('articles.bench.rattle')}
                  </th>
                  <th scope="col" data-num="">
                    {t('articles.bench.rattleSpeedup')}
                  </th>
                  <th scope="col" data-num="">
                    {t('articles.bench.zokkos')}
                  </th>
                  <th scope="col" data-num="">
                    {t('articles.bench.zokkosSpeedup')}
                  </th>
                </>
              ) : (
                <th scope="col" data-num="">
                  {t('articles.bench.zokkos')}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {kernels.map((kernel) => (
              <tr key={kernel.name}>
                <th scope="row">{kernel.name}</th>
                <td className={styles.unit}>{t('articles.bench.unitValue', {per: kernel.per})}</td>
                {compared ? (
                  <>
                    <td data-num="">{formatTimes(kernel, 'cpp')}</td>
                    <td data-num="">{formatTimes(kernel, 'rattle')}</td>
                    <SpeedupCell kernel={kernel} arm="rattle" />
                    <td data-num="">{formatTimes(kernel, 'zokkos')}</td>
                    <SpeedupCell kernel={kernel} arm="zokkos" />
                  </>
                ) : (
                  <td data-num="">{formatTimes(kernel, 'zokkos')}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {compared ? <p className={styles.note}>{t('articles.bench.note')}</p> : null}
    </div>
  );
}

function SpeedupCell({kernel, arm}: {kernel: Kernel; arm: 'rattle' | 'zokkos'}) {
  if (kernel.cpp === undefined) return <td data-num="">—</td>;
  const ratios = times(kernel, arm).map((time) => kernel.cpp! / time);
  const faster = Math.min(...ratios) > 1;
  return (
    <td data-num="" className={faster ? styles.faster : styles.slower}>
      {speedup(...ratios)}
    </td>
  );
}

// ── FILMS ─────────────────────────────────────────────────────────────────

function Film({film}: {film: Gift['film']}) {
  return <iframe className={styles.film} {...youtubeEmbed(film.youtube, film.title)} />;
}
