'use client';

import * as React from 'react';

import {useWysiwyg} from '~/lib/wysiwyg/context';

import styles from './Wysiwyg.module.css';

/**
 * Dev-only floating launcher and bottom editorial dock.
 * Mounted only when `import.meta.env.DEV` is true; completely stripped from
 * production builds.
 */
export default function WysiwygDock() {
  const {active, setActive, session} = useWysiwyg();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (!active) {
    return (
      <button
        type="button"
        className={styles.launcher}
        onClick={() => setActive(true)}
        title="Open in-site WYSIWYG editor (Alt+E or Cmd/Ctrl+Shift+E)"
      >
        <span>Edit</span>
        <span className={styles.launcherHint}>Alt+E</span>
      </button>
    );
  }

  return (
    <div className={styles.dockWrap} role="region" aria-label="WYSIWYG editor bar">
      {session?.error ? (
        <div className={styles.dockError} role="alert">
          {session.error}
        </div>
      ) : null}

      <div className={styles.dock}>
        <div className={styles.dockGroup}>
          <span className={styles.dockTag}>WYSIWYG</span>
          {session ? (
            <>
              <span className={styles.dockFile}>{session.file}</span>
              {session.badge ? <span className={styles.dockBadge}>{session.badge}</span> : null}
              {session.saving ? (
                <span className={styles.dockStatus}>Saving…</span>
              ) : session.dirty ? (
                <span className={styles.dockStatusDirty}>Unsaved changes</span>
              ) : session.statusMessage ? (
                <span className={styles.dockStatusSaved}>{session.statusMessage}</span>
              ) : (
                <span className={styles.dockStatus}>Up to date</span>
              )}
            </>
          ) : (
            <span className={styles.dockStatus}>
              Read-only route — open About to edit
            </span>
          )}
        </div>

        <div className={styles.dockGroup}>
          {session?.extraControls}

          {session?.onUndo ? (
            <button
              type="button"
              className={styles.btn}
              onClick={session.onUndo}
              disabled={!session.canUndo || session.saving}
              title="Undo"
            >
              Undo
            </button>
          ) : null}

          {session?.onRedo ? (
            <button
              type="button"
              className={styles.btn}
              onClick={session.onRedo}
              disabled={!session.canRedo || session.saving}
              title="Redo"
            >
              Redo
            </button>
          ) : null}

          {session ? (
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={session.onDiscard}
                disabled={!session.dirty || session.saving}
              >
                Discard
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => {
                  void session.onSave();
                }}
                disabled={!session.dirty || session.saving}
                title="Save to disk (Cmd/Ctrl+S)"
              >
                {session.saving ? 'Saving…' : 'Save ⌘S'}
              </button>
            </>
          ) : null}

          <button type="button" className={styles.btn} onClick={() => setActive(false)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
