import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { server } from '../test/server';
import { homeWidgetsEmpty, homeWidgetsListed, homeWidgetsUnavailable, SAMPLE_WIDGETS } from './mocks';
import { readHomeWidgets, useHomeWidgets } from './home';

function wrapper({ children }: { children: ReactNode }): ReactNode {
  const client = new QueryClient({ defaultOptions: { queries: { retry: 3, retryDelay: 60_000 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('readHomeWidgets', () => {
  it('reads the descriptors the server lists, in its order', async () => {
    server.use(homeWidgetsListed);
    await expect(readHomeWidgets()).resolves.toEqual(SAMPLE_WIDGETS);
  });

  it('reads an empty list when no module registers a widget', async () => {
    server.use(homeWidgetsEmpty);
    await expect(readHomeWidgets()).resolves.toEqual([]);
  });

  it('throws a sentence for the user when the server refuses', async () => {
    server.use(homeWidgetsUnavailable);
    await expect(readHomeWidgets()).rejects.toThrow('Le tableau de bord est indisponible. Réessayez dans un instant.');
  });
});

describe('useHomeWidgets', () => {
  it('gives the descriptors once read', async () => {
    server.use(homeWidgetsListed);
    const { result } = renderHook(() => useHomeWidgets(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(SAMPLE_WIDGETS));
  });

  it('reports the error instead of retrying: the page offers its own « Réessayer »', async () => {
    server.use(homeWidgetsUnavailable);
    const { result } = renderHook(() => useHomeWidgets(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
