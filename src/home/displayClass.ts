import { useMediaQuery } from '../layout/useMediaQuery';
import type { DisplayClass } from './useStoredLayout';

/** Width (px) up to which the home screen becomes one column: the same as the current portal's stylesheet. */
export const PHONE_MAX_WIDTH: number = 900;

/** The media query of the phone layout of the home screen. */
export const HOME_PHONE_QUERY: string = `(max-width: ${PHONE_MAX_WIDTH}px)`;

/** Display class of the window, followed when it is resized: `mobile` up to 900 px, `ordinateur` beyond. */
export function useDisplayClass(): DisplayClass {
  return useMediaQuery(HOME_PHONE_QUERY) ? 'mobile' : 'ordinateur';
}
