import createClient from 'openapi-fetch';
import { antiforgeryMiddleware } from './antiforgery';
import type { paths } from './schema';

/**
 * Typed client of the portal API (BFF), generated from contracts/portail-api.openapi.yaml; same origin, so the session cookie travels with every call.
 * fetch is looked up at each call, not captured at load: MSW (tests, public demo) replaces it after this module is loaded.
 */
export const api = createClient<paths>({
  baseUrl: window.location.origin,
  credentials: 'same-origin',
  fetch: (_request: Request) => globalThis.fetch(_request),
});

api.use(antiforgeryMiddleware());
