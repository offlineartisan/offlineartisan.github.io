'use client';

import * as React from 'react';
import {Link} from 'react-router';

import pageStyles from '~/components/AboutPage.module.css';
import {ABOUT} from '~/lib/content/about';
import type {AboutItem} from '~/lib/content/about';
import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';
import {useRegisterWysiwygSession} from '~/lib/wysiwyg/context';
import type {AboutData} from '~/lib/wysiwyg/types';

import {AutoTextArea} from './AutoTextArea';
import {useUndoState} from './useUndoState';
import styles from './Wysiwyg.module.css';

function cloneAbout(): AboutData {
  return {
    title: ABOUT.title,
    portrait: {...ABOUT.portrait},
    legalName: ABOUT.legalName,
    intro: [...ABOUT.intro],
    focus: {
      heading: ABOUT.focus.heading,
      items: ABOUT.focus.items.map((item) => ({...item})),
    },
    principles: {
      heading: ABOUT.principles.heading,
      items: ABOUT.principles.items.map((item) => ({...item})),
    },
    commissions: {...ABOUT.commissions},
    instagramLabel: ABOUT.instagramLabel,
  };
}

export default function AboutPageEditor() {
  const t = useT();
  const site = useSite();
  const initial = React.useMemo(() => cloneAbout(), []);
  const {value: data, set, undo, redo, reset, markSaved, dirty, canUndo, canRedo} =
    useUndoState<AboutData>(initial);

  const [showPortraitConfig, setShowPortraitConfig] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = React.useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/__wysiwyg/about', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as {ok?: boolean; error?: string; file?: string};
      if (!res.ok || !json.ok) {
        setError(json.error ?? `Save failed (${res.status})`);
        return;
      }
      markSaved(data);
      setStatusMessage(`Saved ${json.file ?? 'about.ts'}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error while saving.');
    } finally {
      setSaving(false);
    }
  }, [data, markSaved]);

  const handleDiscard = React.useCallback(() => {
    reset(cloneAbout());
    setStatusMessage('Reverted to disk');
    setError(null);
  }, [reset]);

  const extraControls = React.useMemo(
    () => (
      <button
        type="button"
        className={`${styles.btn} ${showPortraitConfig ? styles.btnActive : ''}`}
        onClick={() => setShowPortraitConfig((v) => !v)}
      >
        Portrait
      </button>
    ),
    [showPortraitConfig],
  );

  const session = React.useMemo(
    () => ({
      file: 'app/lib/content/about.ts',
      dirty,
      saving,
      statusMessage,
      error,
      canUndo,
      canRedo,
      onSave: handleSave,
      onDiscard: handleDiscard,
      onUndo: undo,
      onRedo: redo,
      extraControls,
    }),
    [
      dirty,
      saving,
      statusMessage,
      error,
      canUndo,
      canRedo,
      handleSave,
      handleDiscard,
      undo,
      redo,
      extraControls,
    ],
  );

  useRegisterWysiwygSession(session);

  const updateSection = (
    key: 'focus' | 'principles',
    updater: (section: {heading: string; items: AboutItem[]}) => {
      heading: string;
      items: AboutItem[];
    },
  ) => {
    set((prev) => ({...prev, [key]: updater(prev[key])}));
    setStatusMessage(null);
  };

  return (
    <div className={`${pageStyles.root} ${styles.pagePad}`}>
      <main className={pageStyles.main} id="content">
        <article
          className={pageStyles.article}
          data-portrait={data.portrait.src ? 'true' : 'false'}
        >
          <h1 className={pageStyles.name}>{site.name}</h1>

          {data.portrait.src ? (
            <div className={pageStyles.portrait} data-limbo-exempt="">
              <img
                className={pageStyles.portraitImage}
                src={data.portrait.src}
                alt={data.portrait.alt}
                width={data.portrait.width}
                height={data.portrait.height}
                loading="eager"
              />
            </div>
          ) : null}

          <div className={pageStyles.body}>
            {showPortraitConfig ? (
              <div className={styles.settingsGrid} style={{marginBottom: '1rem'}}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Portrait URL (blank omits portrait)</span>
                  <input
                    type="text"
                    className={styles.input}
                    value={data.portrait.src ?? ''}
                    placeholder="/portrait.jpg"
                    onChange={(event) => {
                      const src = event.target.value.trim() || null;
                      set((prev) => ({...prev, portrait: {...prev.portrait, src}}));
                      setStatusMessage(null);
                    }}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Alt text</span>
                  <input
                    type="text"
                    className={styles.input}
                    value={data.portrait.alt}
                    onChange={(event) => {
                      const alt = event.target.value;
                      set((prev) => ({...prev, portrait: {...prev.portrait, alt}}));
                      setStatusMessage(null);
                    }}
                  />
                </label>
              </div>
            ) : null}

            <AutoTextArea
              className={pageStyles.legalName}
              value={data.legalName}
              singleLine
              ariaLabel="Legal name"
              onChange={(legalName) => {
                set((prev) => ({...prev, legalName}));
                setStatusMessage(null);
              }}
            />

            {data.intro.map((paragraph, idx) => (
              <div key={idx} className={styles.subListRowWide}>
                <AutoTextArea
                  className={pageStyles.intro}
                  value={paragraph}
                  ariaLabel={`Intro paragraph ${idx + 1}`}
                  placeholder="Introductory paragraph"
                  onChange={(nextText) => {
                    set((prev) => ({
                      ...prev,
                      intro: prev.intro.map((p, i) => (i === idx ? nextText : p)),
                    }));
                    setStatusMessage(null);
                  }}
                />
                <div className={styles.rowBtns}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnSmall}`}
                    disabled={idx === 0}
                    title="Move paragraph up"
                    onClick={() => {
                      set((prev) => {
                        const list = [...prev.intro];
                        const [m] = list.splice(idx, 1);
                        list.splice(idx - 1, 0, m);
                        return {...prev, intro: list};
                      });
                      setStatusMessage(null);
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                    disabled={data.intro.length <= 1}
                    title="Remove paragraph"
                    onClick={() => {
                      set((prev) => ({
                        ...prev,
                        intro: prev.intro.filter((_, i) => i !== idx),
                      }));
                      setStatusMessage(null);
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}

            <div className={styles.sectionEditBar}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSmall}`}
                onClick={() => {
                  set((prev) => ({...prev, intro: [...prev.intro, '']}));
                  setStatusMessage(null);
                }}
              >
                + Paragraph
              </button>
            </div>

            <EditableAboutSection
              id="focus"
              section={data.focus}
              onChange={(updater) => updateSection('focus', updater)}
            />

            <EditableAboutSection
              id="principles"
              section={data.principles}
              onChange={(updater) => updateSection('principles', updater)}
            />

            <section className={pageStyles.section} aria-labelledby="commissions">
              <h2 className={pageStyles.sectionHeading} id="commissions">
                <AutoTextArea
                  className={pageStyles.sectionHeading}
                  value={data.commissions.heading}
                  singleLine
                  ariaLabel="Work and licensing heading"
                  onChange={(heading) => {
                    set((prev) => ({...prev, commissions: {...prev.commissions, heading}}));
                    setStatusMessage(null);
                  }}
                />
              </h2>

              <p className={pageStyles.commissions}>
                <AutoTextArea
                  value={data.commissions.lead}
                  ariaLabel="Commissions lead text"
                  onChange={(lead) => {
                    set((prev) => ({...prev, commissions: {...prev.commissions, lead}}));
                    setStatusMessage(null);
                  }}
                />
                <span style={{display: 'inline-flex', alignItems: 'center', gap: '1ch', marginTop: '0.4rem'}}>
                  <span className={styles.fieldLabel}>Contact link text:</span>
                  <input
                    type="text"
                    className={styles.editableInline}
                    value={data.commissions.linkLabel}
                    aria-label="Contact link label"
                    onChange={(event) => {
                      const linkLabel = event.target.value;
                      set((prev) => ({...prev, commissions: {...prev.commissions, linkLabel}}));
                      setStatusMessage(null);
                    }}
                  />
                  <span className={styles.fieldLabel}>Trailing text:</span>
                  <input
                    type="text"
                    className={styles.editableInline}
                    style={{minWidth: '24ch'}}
                    value={data.commissions.trail}
                    aria-label="Commissions trailing text"
                    onChange={(event) => {
                      const trail = event.target.value;
                      set((prev) => ({...prev, commissions: {...prev.commissions, trail}}));
                      setStatusMessage(null);
                    }}
                  />
                </span>
              </p>

              {site.instagramUrl ? (
                <p className={pageStyles.links}>
                  <a className={pageStyles.link} href={site.instagramUrl} rel="me noopener">
                    {data.instagramLabel}
                  </a>
                </p>
              ) : null}
            </section>
          </div>

          <Link className={pageStyles.back} to="/" prefetch="intent">
            <span aria-hidden="true">⭠</span> {t('common.actionsNav.backHome')}
          </Link>
        </article>
      </main>
    </div>
  );
}

function EditableAboutSection({
  id,
  section,
  onChange,
}: {
  id: string;
  section: {heading: string; items: AboutItem[]};
  onChange: (
    updater: (s: {heading: string; items: AboutItem[]}) => {heading: string; items: AboutItem[]},
  ) => void;
}) {
  return (
    <section className={pageStyles.section} aria-labelledby={id}>
      <h2 className={pageStyles.sectionHeading} id={id}>
        <AutoTextArea
          className={pageStyles.sectionHeading}
          value={section.heading}
          singleLine
          ariaLabel={`${id} section heading`}
          onChange={(heading) => onChange((prev) => ({...prev, heading}))}
        />
      </h2>

      <ul className={pageStyles.list}>
        {section.items.map((item, idx) => (
          <li className={pageStyles.item} key={idx}>
            <div className={styles.subListRow}>
              <AutoTextArea
                className={pageStyles.itemLabel}
                value={item.label}
                singleLine
                ariaLabel={`${section.heading} item ${idx + 1} label`}
                placeholder="Label"
                onChange={(label) =>
                  onChange((prev) => ({
                    ...prev,
                    items: prev.items.map((it, i) => (i === idx ? {...it, label} : it)),
                  }))
                }
              />
              <AutoTextArea
                value={item.text}
                ariaLabel={`${section.heading} item ${idx + 1} description`}
                placeholder="Description"
                onChange={(text) =>
                  onChange((prev) => ({
                    ...prev,
                    items: prev.items.map((it, i) => (i === idx ? {...it, text} : it)),
                  }))
                }
              />
              <div className={styles.rowBtns}>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSmall}`}
                  disabled={idx === 0}
                  title="Move item up"
                  onClick={() =>
                    onChange((prev) => {
                      const list = [...prev.items];
                      const [m] = list.splice(idx, 1);
                      list.splice(idx - 1, 0, m);
                      return {...prev, items: list};
                    })
                  }
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                  title="Remove item"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      items: prev.items.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  ×
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.sectionEditBar}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSmall}`}
          onClick={() =>
            onChange((prev) => ({
              ...prev,
              items: [...prev.items, {label: 'New topic', text: ''}],
            }))
          }
        >
          + Item
        </button>
      </div>
    </section>
  );
}
