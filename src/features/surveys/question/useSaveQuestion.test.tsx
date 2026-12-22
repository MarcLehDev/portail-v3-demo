import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveyRefusedError, type Survey } from '../survey';
import type { QuestionValues } from './questionSchema';
import { useSaveQuestion } from './useSaveQuestion';
import { SURVEY_KEY } from '../survey';

const VALUES: QuestionValues = { text: 'Quel outil ?', help: '', type: 'free-text', options: [], pageId: 'page-1', required: false, conditions: [] };
const REQUEST = { surveyId: SAMPLE_SURVEY.id, questionId: null, values: VALUES };
const READ_AGAIN: Survey = { ...SAMPLE_SURVEY, questionCount: 4 };

function setup(_status: number, _body: object): { client: QueryClient; result: ReturnType<typeof renderHook<ReturnType<typeof useSaveQuestion>, unknown>>['result'] } {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys/:surveyId/questions', () => HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } })),
  );
  const client: QueryClient = new QueryClient();
  client.setQueryData([SURVEY_KEY, SAMPLE_SURVEY.id], SAMPLE_SURVEY);
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, result: renderHook(() => useSaveQuestion(), { wrapper }).result };
}

describe('useSaveQuestion', () => {
  it('puts the survey read again in the cache once the question is saved', async () => {
    const { client, result } = setup(201, READ_AGAIN);
    await act(() => result.current.mutateAsync(REQUEST));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(READ_AGAIN);
  });

  it('keeps the cache as it is when the save is refused', async () => {
    const { client, result } = setup(422, { title: 'Refusée.', status: 422, errors: { text: ['Trop long.'] } });
    await act(() => result.current.mutateAsync(REQUEST).catch(() => undefined));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(SurveyRefusedError));
    expect(client.getQueryData([SURVEY_KEY, SAMPLE_SURVEY.id])).toEqual(SAMPLE_SURVEY);
  });
});