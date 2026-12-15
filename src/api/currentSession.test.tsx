import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { server } from '../test/server';
import { isAutomaticRead, readSession, useSession } from './currentSession';

const OPEN = { trustedDevice: false, expiresAt: '2026-12-14T08:00:00Z' };

function recordSessionReads(): Array<string | null> {
  const seen: Array<string | null> = [];
  server.use(
    http.get('/api/v1/session', ({ request }) => {
      seen.push(request.headers.get('X-Portail-Automatique'));
      return HttpResponse.json(OPEN);
    }),
  );
  return seen;
}

describe('isAutomaticRead', () => {
  it('is false on the first read of a page: opening a page is the user acting', () => {
    expect(isAutomaticRead(false)).toBe(false);
  });

  it('is true when the cache already holds a session: the read is a background refresh', () => {
    expect(isAutomaticRead(true)).toBe(true);
  });
});

describe('readSession', () => {
  it('marks a background read with X-Portail-Automatique so the session is not extended', async () => {
    const seen = recordSessionReads();
    await readSession(true);
    expect(seen).toEqual(['1']);
  });

  it('sends no mark for a read the user caused', async () => {
    const seen = recordSessionReads();
    await readSession(false);
    expect(seen).toEqual([null]);
  });

  it('throws on a 401', async () => {
    server.use(http.get('/api/v1/session', () => HttpResponse.json({ title: 'Non.', status: 401 }, { status: 401 })));
    await expect(readSession(false)).rejects.toThrow('401');
  });
});

describe('useSession', () => {
  it('marks only the refresh, not the first read', async () => {
    const seen = recordSessionReads();
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useSession(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await result.current.refetch();
    expect(seen).toEqual([null, '1']);
  });
});
