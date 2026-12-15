import createClient from 'openapi-fetch';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { antiforgeryMiddleware, CSRF_HEADER } from './antiforgery';
import type { paths } from './schema';

const STALE: string = 'urn:portail:antiforgery';
let issued: number;
let received: Array<string | null>;

function stale(): Response {
  return HttpResponse.json({ type: STALE, title: 'Jeton périmé.', status: 403 }, { status: 403, headers: { 'Content-Type': 'application/problem+json' } });
}

function fakeBff(_answers: Array<() => Response>): void {
  issued = 0;
  received = [];
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: `jeton-${++issued}` })),
    http.delete('/api/v1/devices/:id', ({ request }) => {
      received.push(request.headers.get('X-CSRF-TOKEN'));
      return (_answers.shift() ?? (() => new HttpResponse(null, { status: 204 })))();
    }),
    http.get('/api/v1/session', () => HttpResponse.json({}, { status: 401 })),
    http.delete('/api/v1/session', () => new HttpResponse(null, { status: 204 })),
    http.post('/api/v1/session', () => HttpResponse.json({ redirectTo: '/' })),
  );
}

function newApi(): ReturnType<typeof createClient<paths>> {
  const client = createClient<paths>({ baseUrl: window.location.origin, fetch: (_request: Request) => globalThis.fetch(_request) });
  client.use(antiforgeryMiddleware());
  return client;
}

type Api = ReturnType<typeof createClient<paths>>;

function removeDevice(_api: Api): Promise<{ response: Response }> {
  return _api.DELETE('/api/v1/devices/{id}', { params: { path: { id: 'a' }, header: CSRF_HEADER } });
}

describe('antiforgeryMiddleware, token of a write', () => {
  it('sends the issued token on a write and asks for none on a read', async () => {
    fakeBff([]);
    const api = newApi();
    await api.GET('/api/v1/session');
    expect(issued).toBe(0);
    await removeDevice(api);
    expect(received).toEqual(['jeton-1']);
  });

  it('keeps the token between two writes', async () => {
    fakeBff([]);
    const api = newApi();
    await removeDevice(api);
    await removeDevice(api);
    expect([issued, received]).toEqual([1, ['jeton-1', 'jeton-1']]);
  });

});

describe('antiforgeryMiddleware, stale token', () => {
  it('asks for a new token and sends the write again once when the token is stale', async () => {
    fakeBff([stale]);
    const result = await removeDevice(newApi());
    expect([result.response.status, received]).toEqual([204, ['jeton-1', 'jeton-2']]);
  });

  it('gives up after one retry', async () => {
    fakeBff([stale, stale, stale]);
    const result = await removeDevice(newApi());
    expect([result.response.status, received.length]).toEqual([403, 2]);
  });

  it('does not retry a 403 that is not a stale token', async () => {
    fakeBff([() => new HttpResponse(null, { status: 403 })]);
    const result = await removeDevice(newApi());
    expect([result.response.status, received.length]).toEqual([403, 1]);
  });

});

describe('antiforgeryMiddleware, identity change', () => {
  it('asks for a new token after a sign-in or sign-out, which binds the token to the new identity', async () => {
    fakeBff([]);
    const api = newApi();
    await removeDevice(api);
    await api.POST('/api/v1/session', { params: { header: CSRF_HEADER }, body: { password: 'p', code: '123456', trustedDevice: false } });
    await removeDevice(api);
    await api.DELETE('/api/v1/session', { params: { header: CSRF_HEADER } });
    await removeDevice(api);
    expect([issued, received]).toEqual([3, ['jeton-1', 'jeton-2', 'jeton-3']]);
  });
});
