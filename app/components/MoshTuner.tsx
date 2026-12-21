'use client';

import * as React from 'react';

//NOTE: Lazy-loaded so the tuning panel's UI, CSS, and preset metadata stay
//NOTE: out of the root client chunk.
const MoshTunerPanel = React.lazy(() => import('./MoshTunerPanel'));

/**
 * The tuning panel shell. Not in the DOM until asked for: press the backtick,
 * or load any page with `?tune=1`.
 */
export function MoshTuner() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).has('tune')) setOpen(true);
  }, []);

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.code !== 'Backquote' || event.metaKey || event.ctrlKey) return;
      const el = event.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el?.isContentEditable) return;
      event.preventDefault();
      setOpen((v) => !v);
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) return null;

  return (
    <React.Suspense fallback={null}>
      <MoshTunerPanel onClose={() => setOpen(false)} />
    </React.Suspense>
  );
}
