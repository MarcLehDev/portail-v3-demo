import { http, HttpResponse, type HttpHandler } from 'msw';
import { safeReturnUrl } from '../api/returnUrl';
import type { components } from '../api/schema';
import { surveyHandlers } from './demoSurveys';
import { DEMO_CODE, DEMO_PASSWORD, DEMO_WIDGETS, demoCharte, demoDevices } from './demoData';

type Problem = components['schemas']['Problem'];
type Device = components['schemas']['Device'];
type SignInRequest = components['schemas']['SignInRequest'];

const SESSION_KEY: string = 'portail-demo-signed-in';
const SESSION_HOURS: number = 20;
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

function problem(_title: string, _status: number): Response {
  return HttpResponse.json<Problem>({ title: _title, status: _status }, { status: _status, headers: PROBLEM_JSON });
}

/** A protected read: the data when someone signed in, the 401 of the real API otherwise. */
function whenSignedIn<T extends object>(_store: Storage, _data: () => T): () => Response {
  return (): Response => (_store.getItem(SESSION_KEY) === null ? problem('Session expirée.', 401) : HttpResponse.json<T>(_data()));
}

function sessionHandlers(_store: Storage): HttpHandler[] {
  const expiresAt = (): string => new Date(Date.now() + SESSION_HOURS * 3_600_000).toISOString();
  return [
    http.get('/api/v1/session', whenSignedIn(_store, () => ({ trustedDevice: false, expiresAt: expiresAt() }))),
    http.post('/api/v1/session', async ({ request }): Promise<Response> => {
      const input = (await request.json()) as SignInRequest;
      if (input.password !== DEMO_PASSWORD || input.code.replace(/[\s-]/g, '') !== DEMO_CODE) return problem('Identifiants ou code invalides.', 401);
      _store.setItem(SESSION_KEY, '1');
      return HttpResponse.json({ redirectTo: safeReturnUrl(input.returnUrl) });
    }),
    http.delete('/api/v1/session', (): Response => {
      _store.removeItem(SESSION_KEY);
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}

function deviceHandlers(_store: Storage): HttpHandler[] {
  let devices: Device[] = demoDevices();
  return [
    http.get('/api/v1/devices', whenSignedIn(_store, () => devices)),
    http.delete('/api/v1/devices/:id', ({ params }): Response => {
      devices = devices.filter((d: Device): boolean => d.id !== params['id']);
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}

/**
 * The fake BFF of the public demo, typed by the contract like the handlers of the tests. Nothing leaves the browser: the session is a
 * flag in `_store` (so a reload keeps it), the data is fictitious, and any other API address answers 404.
 */
export function createDemoHandlers(_store: Storage): HttpHandler[] {
  return [
    http.get('/health', () => HttpResponse.json({ status: 'Healthy' })),
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'demo' })),
    ...sessionHandlers(_store),
    ...deviceHandlers(_store),
    ...surveyHandlers(_store),
    http.get('/api/v1/home/widgets', whenSignedIn(_store, () => DEMO_WIDGETS)),
    http.get('/api/v1/charte', whenSignedIn(_store, demoCharte)),
    http.all('/api/*', () => problem('Cette fonction n’existe pas dans la démonstration.', 404)),
  ];
}
