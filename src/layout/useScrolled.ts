import { useEffect, useState } from 'react';

/** Vertical scroll (px) beyond which the bar of the phone becomes transparent. */
export const SCROLL_THRESHOLD_PX: number = 8;

/** True once the page has scrolled past the threshold; false again when it comes back to the top. */
export function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState<boolean>(() => window.scrollY > SCROLL_THRESHOLD_PX);
  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
}
