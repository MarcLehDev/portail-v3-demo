import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SURVEY_KEY, SurveyRefusedError, SurveyUpstreamError, type Survey } from '../survey';
import { useChangeQuestionPage } from './useChangeQuestionPage';

const REQUEST = { surveyId: SAMPLE_SURVEY.id, questionId: 'q-9', pageId: 'page-2' };
const READ_AGAIN: Survey = { ...SAMPLE_SURVEY, questionCount: 4 };
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

function setup(_status: number, _body: object): { client: QueryClient; result: ReturnType<typeof renderHook<ReturnType<typeof useChangeQuestionPage>, unknown>>['result'] } {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId/page', () => HttpResponse.json(_body, { status: _status, headers: PROBLEM_JSON })),
  );
  const client: QueryClient = new QueryClient();
  client.setQueryData([SURVEY_KEY, SAMPLE_SURVEY.id], SAMPLE_SURVEY);
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, result: renderHook(() => useChangeQuestionPage(), { wrapper }).result };
}

describe('useChangeQuestionPage', () => {
  it('puts the survey read again in the cache once the page is changed', async () => {
    const { client, result } = setup(200, READ_AGAIN);
    await act(() => result.current.mutateAsync(REQUEST));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(READ_AGAIN);
  });

  it('keeps the cache as it is when the move is refused', async () => {
    const { client, result } = setup(422, { title: 'Refusé.', status: 422, errors: { pageId: ['Source après cible.'] } });
    await act(() => result.current.mutateAsync(REQUEST).catch(() => undefined));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(SurveyRefusedError));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(SAMPLE_SURVEY);
  });

  it('puts the survey read again in the cache when the survey service fails halfway', async () => {
    const { client, result } = setup(502, { title: 'Injoignable.', status: 502, survey: READ_AGAIN, stateMayHaveChanged: true });
    await act(() => result.current.mutateAsync(REQUEST).catch(() => undefined));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(SurveyUpstreamError));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(READ_AGAIN);
  });

  it('keeps the cache as it is when the service fails and the survey could not be read', async () => {
    const { client, result } = setup(502, { title: 'Injoignable.', status: 502, stateMayHaveChanged: false });
    await act(() => result.current.mutateAsync(REQUEST).catch(() => undefined));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(SurveyUpstreamError));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(SAMPLE_SURVEY);
  });
});
