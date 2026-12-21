'use client';

import styles from './HomePage.module.css';

import {useSite} from '~/lib/site';

/** Blank home page over `LimboMosh`. */
export function HomePage() {
  const site = useSite();

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <h1 className={styles.name}>{site.name}</h1>
      </main>
    </div>
  );
}
