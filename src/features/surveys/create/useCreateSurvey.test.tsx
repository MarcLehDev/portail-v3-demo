import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveyRefusedError } from '../survey';
import type { SurveyHeaderValues } from './surveyHeaderSchema';
import { useCreateSurvey } from './useCreateSurvey';

import { SURVEYS_KEY } from '../survey';


const VALUES: SurveyHeaderValues = { title: 'Essai', description: '', startDate: '2026-12-01', endDate: '2026-12-31', active: true, showGdpr: false };

function setup(_status: number, _body: object): { invalidate: ReturnType<typeof vi.spyOn>; result: ReturnType<typeof renderHook<ReturnType<typeof useCreateSurvey>, unknown>>['result'] } {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys', () => HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } })),
  );
  const client: QueryClient = new QueryClient();
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { invalidate, result: renderHook(() => useCreateSurvey(), { wrapper }).result };
}

describe('useCreateSurvey', () => {
  it('reads the list again once the survey is created', async () => {
    const { invalidate, result } = setup(201, SAMPLE_SURVEY);
    await act(() => result.current.mutateAsync(VALUES));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: [SURVEYS_KEY] });
  });

  it('keeps the list as it is when the creation is refused', async () => {
    const { invalidate, result } = setup(422, { title: 'Refusé.', status: 422, errors: { title: ['Déjà pris.'] } });
    await act(() => result.current.mutateAsync(VALUES).catch(() => undefined));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(SurveyRefusedError));
    expect(invalidate).not.toHaveBeenCalled();
  });
});
