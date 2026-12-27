'use client';

import styles from './ArtistFooter.module.css';

import * as React from 'react';

import {isFieldPaused, isFieldStatic, onFieldChange, setFieldPaused} from '~/lib/field';
import {useT} from '~/lib/i18n';

/** One line: the copyright, the control for the field, and EOF. */
export function ArtistFooter() {
  const t = useT();

  /*
    False on the server and on the first client render, so the two agree. The
    stored choice and renderer capability are read after hydration.
  */
  const [paused, setPaused] = React.useState(false);
  const [isStatic, setIsStatic] = React.useState(false);
  React.useEffect(() => {
    const sync = () => {
      setPaused(isFieldPaused());
      setIsStatic(isFieldStatic());
    };
    sync();
    return onFieldChange(sync);
  }, []);

  return (
    <footer className={styles.root} aria-label={t('footer.ariaLabel')}>
      <span className={styles.copyright}>{t('footer.copyright')}</span>

      <a href="/skeletons/" className={styles.link}>
        {t('footer.skeletons')}
      </a>

      {/*
        The field behind the page never stops by itself on a real GPU. This
        stops it, and the choice is kept for the next visit. It is hidden when
        the system asks for reduced motion, or when the field is already held
        still on a software rasterizer.
      */}
      {!isStatic ? (
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={paused}
          onClick={() => setFieldPaused(!paused)}
        >
          {paused ? t('footer.field.resume') : t('footer.field.pause')}
          <span className={styles.toggleObject}> {t('footer.field.object')}</span>
        </button>
      ) : null}

      <span className={styles.eof}>{t('footer.eof')}</span>
    </footer>
  );
}
