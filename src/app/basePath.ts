/**
 * Base path the front is served under: `/` in production (the BFF serves it at the root of its origin), the repository name on
 * GitHub Pages (public demo). It comes from Vite's `base` option.
 */
export const BASE_URL: string = import.meta.env.BASE_URL;

/** The base in the form the router expects: no trailing slash, empty at the root of a domain. */
export function routerBasename(_base: string): string {
  return _base.endsWith('/') ? _base.slice(0, -1) : _base;
}

/** The path inside the application for a browser path: the base the address carries is removed, the root is `/`. */
export function pathWithoutBase(_pathname: string, _basename: string): string {
  if (_basename === '') return _pathname;
  if (_pathname === _basename) return '/';
  return _pathname.startsWith(`${_basename}/`) ? _pathname.slice(_basename.length) : _pathname;
}
