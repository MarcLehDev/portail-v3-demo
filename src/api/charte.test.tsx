import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { server } from '../test/server';
import { charteRead, charteUnavailable, SAMPLE_CHARTE } from './mocks';
import { readCharte, useCharte } from './charte';

function wrapper({ children }: { children: ReactNode }): ReactNode {
  const client = new QueryClient({ defaultOptions: { queries: { retry: 3, retryDelay: 60_000 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('readCharte', () => {
  it('reads the version, the tokens, the icons and the rendered rules', async () => {
    server.use(charteRead);
    await expect(readCharte()).resolves.toEqual(SAMPLE_CHARTE);
  });

  it('throws a sentence for the user when the server refuses', async () => {
    server.use(charteUnavailable);
    await expect(readCharte()).rejects.toThrow('La charte graphique est indisponible. Réessayez dans un instant.');
  });
});

describe('useCharte', () => {
  it('gives the charter once read', async () => {
    server.use(charteRead);
    const { result } = renderHook(() => useCharte(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(SAMPLE_CHARTE));
  });

  it('reports the error instead of retrying: the page offers its own « Réessayer »', async () => {
    server.use(charteUnavailable);
    const { result } = renderHook(() => useCharte(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
