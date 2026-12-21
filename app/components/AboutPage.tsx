'use client';

import styles from './AboutPage.module.css';

import * as React from 'react';
import {Link} from 'react-router';

import {useSite} from '~/lib/site';
import {useT} from '~/lib/i18n';

import {ABOUT} from '~/lib/content/about';
import type {AboutItem} from '~/lib/content/about';
import {useWysiwyg} from '~/lib/wysiwyg/context';

const AboutPageEditor = import.meta.env.DEV
  ? React.lazy(() => import('./wysiwyg/AboutPageEditor'))
  : null;

/**
 * About page: Nicholas Bowen's engineering focus areas, priorities, and
 * contact links on an opaque panel over `LimboMosh`.
 */
export function AboutPage() {
  const t = useT();
  const site = useSite();
  const wysiwyg = useWysiwyg();

  if (import.meta.env.DEV && wysiwyg.active && AboutPageEditor) {
    return (
      <React.Suspense fallback={null}>
        <AboutPageEditor />
      </React.Suspense>
    );
  }

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <article
          className={styles.article}
          data-portrait={ABOUT.portrait.src ? 'true' : 'false'}
        >
          {/* Visually hidden h1 so the document keeps a top-level heading without repeating the header wordmark. */}
          <h1 className={styles.name}>{site.name}</h1>

          <Portrait />

          <div className={styles.body}>
            <p className={styles.legalName}>{ABOUT.legalName}</p>

            {ABOUT.intro.map((paragraph) => (
              <p className={styles.intro} key={paragraph}>
                {paragraph}
              </p>
            ))}

            <AboutSection
              id="focus"
              heading={ABOUT.focus.heading}
              items={ABOUT.focus.items}
            />

            <AboutSection
              id="principles"
              heading={ABOUT.principles.heading}
              items={ABOUT.principles.items}
            />

            <section className={styles.section} aria-labelledby="commissions">
              <h2 className={styles.sectionHeading} id="commissions">
                {ABOUT.commissions.heading}
              </h2>

              <p className={styles.commissions}>
                {ABOUT.commissions.lead}{' '}
                <Link className={styles.link} to="/contact">
                  {ABOUT.commissions.linkLabel}
                </Link>{' '}
                {ABOUT.commissions.trail}
              </p>

              {site.instagramUrl ? (
                <p className={styles.links}>
                  <a className={styles.link} href={site.instagramUrl} rel="me noopener">
                    {ABOUT.instagramLabel}
                  </a>
                </p>
              ) : null}
            </section>
          </div>

          <Link className={styles.back} to="/" prefetch="intent">
            <span aria-hidden="true">⭠</span> {t('common.actionsNav.backHome')}
          </Link>
        </article>
      </main>
    </div>
  );
}

function AboutSection({
  id,
  heading,
  items,
}: {
  id: string;
  heading: string;
  items: readonly AboutItem[];
}) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 className={styles.sectionHeading} id={id}>
        {heading}
      </h2>

      <ul className={styles.list}>
        {items.map((item) => (
          <li className={styles.item} key={item.label}>
            <span className={styles.itemLabel}>{item.label}:</span> {item.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Renders the portrait when `ABOUT.portrait.src` is set; otherwise collapses to single-column layout. */
function Portrait() {
  const {portrait} = ABOUT;

  if (!portrait.src) return null;

  return (
    <div className={styles.portrait} data-limbo-exempt="">
      <img
        className={styles.portraitImage}
        src={portrait.src}
        alt={portrait.alt}
        width={portrait.width}
        height={portrait.height}
        loading="eager"
      />
    </div>
  );
}
