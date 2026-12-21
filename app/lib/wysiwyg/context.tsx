'use client';

import * as React from 'react';

export interface WysiwygSession {
  file: string;
  badge?: string;
  dirty: boolean;
  saving: boolean;
  statusMessage: string | null;
  error: string | null;
  canUndo?: boolean;
  canRedo?: boolean;
  onSave: () => Promise<void> | void;
  onDiscard: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  extraControls?: React.ReactNode;
}

export interface WysiwygContextValue {
  active: boolean;
  setActive: (next: boolean) => void;
  toggle: () => void;
  session: WysiwygSession | null;
  setSession: (session: WysiwygSession | null) => void;
}

const NOOP = () => undefined;

const INACTIVE_VALUE: WysiwygContextValue = {
  active: false,
  setActive: NOOP,
  toggle: NOOP,
  session: null,
  setSession: NOOP,
};

const WysiwygContext = React.createContext<WysiwygContextValue>(INACTIVE_VALUE);

const STORAGE_KEY = 'offlineartisan:wysiwyg';

export function useWysiwyg(): WysiwygContextValue {
  if (!import.meta.env.DEV) return INACTIVE_VALUE;
  return React.useContext(WysiwygContext);
}

/**
 * Registers the active page editor's session with the floating dock while
 * mounted, and clears it on unmount.
 */
export function useRegisterWysiwygSession(session: WysiwygSession | null) {
  const {setSession} = useWysiwyg();
  React.useEffect(() => {
    setSession(session);
    return () => setSession(null);
  }, [session, setSession]);
}

export function WysiwygProvider({children}: {children: React.ReactNode}) {
  const [active, setActiveState] = React.useState(false);
  const [session, setSession] = React.useState<WysiwygSession | null>(null);
  const sessionRef = React.useRef<WysiwygSession | null>(null);
  sessionRef.current = session;

  // Hydrate edit state from URL `?edit=1` or sessionStorage on mount only,
  // avoiding SSR/hydration mismatches.
  React.useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === '0') {
      sessionStorage.removeItem(STORAGE_KEY);
      setActiveState(false);
      return;
    }
    if (params.has('edit') || sessionStorage.getItem(STORAGE_KEY) === '1') {
      sessionStorage.setItem(STORAGE_KEY, '1');
      setActiveState(true);
    }
  }, []);

  const setActive = React.useCallback((next: boolean) => {
    if (!next && sessionRef.current?.dirty) {
      const ok = window.confirm('Discard unsaved edits on this page?');
      if (!ok) return;
      sessionRef.current.onDiscard();
    }
    if (next) sessionStorage.setItem(STORAGE_KEY, '1');
    else sessionStorage.removeItem(STORAGE_KEY);
    setActiveState(next);
  }, []);

  const toggle = React.useCallback(() => {
    setActive(!active);
  }, [active, setActive]);

  // Global keyboard shortcuts: Alt+E / Cmd+Shift+E toggles edit mode; Cmd/Ctrl+S saves.
  React.useEffect(() => {
    if (!import.meta.env.DEV) return;
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.metaKey || event.ctrlKey;
      const isToggle =
        (event.altKey && !mod && event.code === 'KeyE') ||
        (mod && event.shiftKey && event.code === 'KeyE');
      if (isToggle) {
        event.preventDefault();
        setActive(!active);
        return;
      }

      if (active && mod && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
        if (sessionRef.current) {
          event.preventDefault();
          void sessionRef.current.onSave();
        }
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, setActive]);

  // Warn before leaving the tab when unsaved edits exist.
  React.useEffect(() => {
    if (!import.meta.env.DEV || !session?.dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [session?.dirty]);

  const value = React.useMemo<WysiwygContextValue>(
    () => ({active, setActive, toggle, session, setSession}),
    [active, setActive, toggle, session],
  );

  return <WysiwygContext.Provider value={value}>{children}</WysiwygContext.Provider>;
}
