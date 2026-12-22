import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { JSX, ReactNode } from 'react';
import { vi } from 'vitest';
import { SAMPLE_SURVEY } from '../../api/mocks';
import { SURVEYS_KEY, type Survey } from './survey';
import { useSurveyWrite } from './useSurveyWrite';

function wrapperOf(_client: QueryClient): ({ children }: { children: ReactNode }) => JSX.Element {
  return function Wrapper({ children }: { children: ReactNode }): JSX.Element {
    return <QueryClientProvider client={_client}>{children}</QueryClientProvider>;
  };
}

describe('useSurveyWrite', () => {
  it('refreshes the survey list and the open surveys after a write (title, dates and « Actif » show there)', async () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useSurveyWrite<number>((): Promise<Survey> => Promise.resolve(SAMPLE_SURVEY)), { wrapper: wrapperOf(client) });
    await act(async () => { await result.current.mutateAsync(1); });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: [SURVEYS_KEY] });
  });

  it('refreshes nothing after a refusal: nothing was written', async () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useSurveyWrite<number>((): Promise<Survey> => Promise.reject(new Error('refus'))), { wrapper: wrapperOf(client) });
    await act(async () => { await result.current.mutateAsync(1).catch((): void => undefined); });
    expect(invalidate).not.toHaveBeenCalled();
  });
});
