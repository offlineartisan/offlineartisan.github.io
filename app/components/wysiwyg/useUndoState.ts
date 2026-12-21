'use client';

import * as React from 'react';

interface UndoHistory<T> {
  past: T[];
  present: T;
  future: T[];
}

export function useUndoState<T>(initial: T) {
  const [baseline, setBaseline] = React.useState<string>(() => JSON.stringify(initial));
  const [history, setHistory] = React.useState<UndoHistory<T>>({
    past: [],
    present: initial,
    future: [],
  });

  const set = React.useCallback((updater: T | ((prev: T) => T)) => {
    setHistory((prev) => {
      const next = typeof updater === 'function'
        ? (updater as (p: T) => T)(prev.present)
        : updater;
      if (next === prev.present) return prev;
      return {
        past: [...prev.past.slice(-49), prev.present],
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = React.useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = React.useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const [next, ...rest] = prev.future;
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: rest,
      };
    });
  }, []);

  const reset = React.useCallback((fresh: T) => {
    setBaseline(JSON.stringify(fresh));
    setHistory({past: [], present: fresh, future: []});
  }, []);

  const markSaved = React.useCallback((saved: T) => {
    setBaseline(JSON.stringify(saved));
  }, []);

  const dirty = React.useMemo(
    () => JSON.stringify(history.present) !== baseline,
    [history.present, baseline],
  );

  return {
    value: history.present,
    set,
    undo,
    redo,
    reset,
    markSaved,
    dirty,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
