import { useSyncExternalStore } from 'react';

/** The query where the layout becomes the phone one (menu in a drawer), the same as the current portal. */
export const PHONE_QUERY: string = '(max-width: 1100px)';

function listOf(_query: string): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(_query) : null;
}

/** Tells whether a CSS media query matches, and follows it when the window is resized. False where the browser cannot answer. */
export function useMediaQuery(_query: string): boolean {
  const subscribe = (_notify: () => void): (() => void) => {
    const list: MediaQueryList | null = listOf(_query);
    list?.addEventListener('change', _notify);
    return () => list?.removeEventListener('change', _notify);
  };
  return useSyncExternalStore(subscribe, () => listOf(_query)?.matches ?? false);
}
