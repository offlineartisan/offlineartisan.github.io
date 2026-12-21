/**
 * Whether the visitor has paused `LimboMosh`.
 *
 * The field moves for as long as the page is open. A reader who finds that
 * hard to read beside, and has not set their system to reduce motion, needs a
 * way to stop it: the control is in the footer, and this is the state it and
 * the field share.
 *
 * A module variable, an event and one localStorage key. The two components are
 * siblings under the root with nothing between them to hold a context, and the
 * choice has to outlast a page load.
 */

const KEY = 'limbo-field';
const EVENT = 'limbo:field';

let paused: boolean | null = null;
let staticField = false;

export function isFieldPaused(): boolean {
  if (paused === null) {
    //NOTE: Storage throws in a private window with storage blocked. The
    //NOTE: control still works there; the choice just does not persist.
    try {
      paused = window.localStorage.getItem(KEY) === 'paused';
    } catch {
      paused = false;
    }
  }
  return paused;
}

export function setFieldPaused(next: boolean) {
  paused = next;
  try {
    if (next) window.localStorage.setItem(KEY, 'paused');
    else window.localStorage.removeItem(KEY);
  } catch {
    //NOTE: See above. Nothing to do.
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Whether `LimboMosh` is permanently still on this device (no WebGL, or a
 * software rasterizer held to a single settled frame). When true, the footer
 * hides the pause control just as it does for `prefers-reduced-motion`.
 */
export function isFieldStatic(): boolean {
  return staticField;
}

export function setFieldStatic(next: boolean) {
  if (staticField === next) return;
  staticField = next;
  window.dispatchEvent(new Event(EVENT));
}

/** Calls `listener` on every change. Returns the function that stops it. */
export function onFieldChange(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
