import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { vi, type Mock } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import type { Survey } from '../survey';
import { emptyQuestionValues } from './questionFormValues';
import { useQuestionForm } from './useQuestionForm';

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
const PAGE_1: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const PAGE_2: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
const SAVED: Survey = { ...SAMPLE_SURVEY, questionCount: 4 };
const MOVED: Survey = { ...SAMPLE_SURVEY, questionCount: 5 };

interface Calls { onSaved: Mock; calls: string[]; result: ReturnType<typeof renderHook<ReturnType<typeof useQuestionForm>, unknown>>['result'] }

function setup(_questionId: string | null, _pageStatus: number = 200, _pageBody: object = MOVED): Calls {
  const calls: string[] = [];
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys/:surveyId/questions', () => { calls.push('add'); return HttpResponse.json(SAVED, { status: 201 }); }),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId', () => { calls.push('save'); return HttpResponse.json(SAVED); }),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId/page', () => {
      calls.push('page');
      return HttpResponse.json(_pageBody, { status: _pageStatus, headers: PROBLEM_JSON });
    }),
  );
  const onSaved: Mock = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
  const initial = { ...emptyQuestionValues(PAGE_1), text: 'Quel outil ?' };
  const hook = renderHook(() => {
    const state = useQuestionForm({ surveyId: SAMPLE_SURVEY.id, questionId: _questionId, initial, onSaved });
    void state.form.formState.errors;
    return state;
  }, { wrapper });
  return { onSaved, calls, result: hook.result };
}

describe('useQuestionForm: the page of an existing question', () => {
  it('saves the question, then changes its page, and hands over the survey read last', async () => {
    const { onSaved, calls, result } = setup('q-9');
    act(() => result.current.form.setValue('pageId', PAGE_2));
    await act(() => result.current.submit());
    expect(calls).toEqual(['save', 'page']);
    expect(onSaved).toHaveBeenCalledWith(MOVED);
  });

  it('does not change the page when it is the same', async () => {
    const { onSaved, calls, result } = setup('q-9');
    await act(() => result.current.submit());
    expect(calls).toEqual(['save']);
    expect(onSaved).toHaveBeenCalledWith(SAVED);
  });

  it('does not change the page of a question being added: the page travels with it', async () => {
    const { calls, result } = setup(null);
    act(() => result.current.form.setValue('pageId', PAGE_2));
    await act(() => result.current.submit());
    expect(calls).toEqual(['add']);
  });
});

describe('useQuestionForm: a refused change of page', () => {
  it('puts the message under the page field and does not close the dialog', async () => {
    const { onSaved, result } = setup('q-9', 422, { title: 'Refusé.', status: 422, errors: { pageId: ['Source après cible.'] } });
    act(() => result.current.form.setValue('pageId', PAGE_2));
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.form.formState.errors.pageId?.message).toBe('Source après cible.'));
    expect(onSaved).not.toHaveBeenCalled();
  });
});

describe('useQuestionForm: the sentence of a refused change of page', () => {
  const REFUSED_PAGE = { title: 'Refusé.', status: 422, errors: { pageId: ['Source après cible.'] } };

  it('shows the sentence of the refusal', async () => {
    const { result } = setup('q-9', 422, REFUSED_PAGE);
    act(() => result.current.form.setValue('pageId', PAGE_2));
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.refusal).toBe('Refusé.'));
  });

  it('forgets it once the next save does not move the question', async () => {
    const { result } = setup('q-9', 422, REFUSED_PAGE);
    act(() => result.current.form.setValue('pageId', PAGE_2));
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.refusal).toBe('Refusé.'));
    act(() => result.current.form.setValue('pageId', PAGE_1));
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.refusal).toBeNull());
  });
});
