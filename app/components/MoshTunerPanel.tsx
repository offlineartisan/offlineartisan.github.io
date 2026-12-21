'use client';

import styles from './MoshTuner.module.css';

import * as React from 'react';

import {
  MOSH_LIVE,
  MOSH_PARAMS,
  MOSH_VARIANTS,
  applyVariant,
  serializeMosh,
} from '~/lib/mosh-params';

export default function MoshTunerPanel({onClose}: {onClose: () => void}) {
  const [values, setValues] = React.useState(() => ({...MOSH_LIVE}));
  const [copied, setCopied] = React.useState(false);

  const set = React.useCallback((key: string, value: number) => {
    MOSH_LIVE[key] = value;
    setValues((v) => ({...v, [key]: value}));
  }, []);

  const variant = React.useCallback((name: string) => {
    applyVariant(MOSH_VARIANTS[name]);
    setValues({...MOSH_LIVE});
  }, []);

  const copy = React.useCallback(async () => {
    const text = serializeMosh();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      console.warn('[MoshTuner] clipboard refused; values follow\n' + text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }, []);

  return (
    <aside className={styles.root} aria-label="Datamosh tuning">
      <header className={styles.head}>
        <span className={styles.title}>MOSH</span>
        <button type="button" className={styles.close} onClick={onClose}>
          esc ` to hide
        </button>
      </header>

      <div className={styles.variants} role="group" aria-label="Variants">
        {Object.keys(MOSH_VARIANTS).map((name) => (
          <button key={name} type="button" className={styles.variant} onClick={() => variant(name)}>
            {name}
          </button>
        ))}
      </div>

      <div className={styles.params}>
        {MOSH_PARAMS.map((param) => (
          <label className={styles.param} key={param.key}>
            <span className={styles.paramHead}>
              <span className={styles.label}>{param.label}</span>
              <output className={styles.value}>{values[param.key]}</output>
            </span>
            <input
              className={styles.slider}
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={values[param.key]}
              onChange={(event) => set(param.key, Number(event.target.value))}
            />
            <span className={styles.hint}>{param.hint}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        className={styles.copy}
        onClick={() => {
          void copy();
        }}
      >
        {copied ? 'copied — paste into mosh-params.ts' : 'copy values'}
      </button>
    </aside>
  );
}
