import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { api } from './client';
import { sessionExpiryMiddleware } from './sessionExpiry';

function unauthorized(): Response {
  return HttpResponse.json({ title: 'Session expirée.', status: 401 }, { status: 401 });
}

async function callsWhenExpired(_send: () => Promise<unknown>): Promise<number> {
  let calls: number = 0;
  const middleware = sessionExpiryMiddleware(() => void calls++);
  api.use(middleware);
  try {
    await _send();
  } finally {
    api.eject(middleware);
  }
  return calls;
}

describe('sessionExpiryMiddleware', () => {
  it('reports a 401 on a read', async () => {
    server.use(http.get('/api/v1/devices', unauthorized));
    expect(await callsWhenExpired(() => api.GET('/api/v1/devices'))).toBe(1);
  });

  it('ignores the 401 of a sign-in attempt: the form shows it', async () => {
    server.use(
      http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
      http.post('/api/v1/session', unauthorized),
    );
    const body = { password: 'x', code: '123456', trustedDevice: false };
    expect(await callsWhenExpired(() => api.POST('/api/v1/session', { params: { header: { 'X-CSRF-TOKEN': '' } }, body }))).toBe(0);
  });

  it('stays silent on a success', async () => {
    server.use(http.get('/api/v1/devices', () => HttpResponse.json([])));
    expect(await callsWhenExpired(() => api.GET('/api/v1/devices'))).toBe(0);
  });
});
