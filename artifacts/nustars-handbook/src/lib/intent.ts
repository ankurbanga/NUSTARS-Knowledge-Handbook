import { useSyncExternalStore } from 'react';

/**
 * A one-shot navigation intent: "after you arrive, scroll to this row/item".
 * Works for cross-page and same-page navigation because pages subscribe to it
 * instead of waiting for the URL to change.
 */
export type NavIntent =
  | { kind: 'row'; component: string; rowId: string }
  | { kind: 'anchor'; component: string; anchor: string }
  | { kind: 'rocket'; section: string };
export type StoredIntent = NavIntent & { id: number };

let current: StoredIntent | null = null;
let sequence = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function requestIntent(intent: NavIntent) {
  current = { ...intent, id: ++sequence };
  notify();
}
export function clearIntent(id: number) {
  if (current?.id !== id) return;
  current = null;
  notify();
}
export const peekIntent = () => current;
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const useNavIntent = () => useSyncExternalStore(subscribe, peekIntent, peekIntent);

/** Restartable 1.6 s highlight on any element (opacity-only overlay, see .is-flash). */
export function flashElement(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove('is-flash');
  void el.offsetWidth;
  el.classList.add('is-flash');
  window.setTimeout(() => el.classList.remove('is-flash'), 1700);
}
