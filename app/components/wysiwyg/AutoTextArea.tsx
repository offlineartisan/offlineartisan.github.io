'use client';

import * as React from 'react';

import styles from './Wysiwyg.module.css';

interface AutoTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  ariaLabel: string;
  singleLine?: boolean;
}

/**
 * Borderless auto-sizing textarea that inherits the host element's exact
 * typography so inline edits look identical to the published page.
 */
export function AutoTextArea({
  value,
  onChange,
  className,
  placeholder,
  ariaLabel,
  singleLine = false,
}: AutoTextAreaProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className={className ? `${className} ${styles.editable}` : styles.editable}
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(event) => {
        const next = singleLine
          ? event.target.value.replace(/\r?\n/g, ' ')
          : event.target.value;
        onChange(next);
      }}
      onKeyDown={(event) => {
        if (singleLine && event.key === 'Enter') {
          event.preventDefault();
        }
      }}
    />
  );
}
