import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { emptyQuestionValues } from './questionFormValues';
import { useQuestionForm } from './useQuestionForm';

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
const PAGE: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';

function setup(_status: number, _body: object, _questionId: string | null = null) {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys/:surveyId/questions', () => HttpResponse.json(_body, { status: _status, headers: PROBLEM_JSON })),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId', () => HttpResponse.json(_body, { status: _status, headers: PROBLEM_JSON })),
  );
  const onSaved = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
  const initial = { ...emptyQuestionValues(PAGE), text: 'Quel outil ?' };
  const hook = renderHook(
    () => {
      const state = useQuestionForm({ surveyId: SAMPLE_SURVEY.id, questionId: _questionId, initial, onSaved });
      void state.form.formState.errors; // read while rendering, as the dialog does: react-hook-form only tracks what is read then
      return state;
    },
    { wrapper },
  );
  return { onSaved, result: hook.result };
}

describe('useQuestionForm: saved', () => {
  it('hands over the survey read again', async () => {
    const { onSaved, result } = setup(201, SAMPLE_SURVEY);
    await act(() => result.current.submit());
    expect(onSaved).toHaveBeenCalledWith(SAMPLE_SURVEY);
  });
});

describe('useQuestionForm: refused', () => {
  it('puts the server messages under their fields and keeps the input', async () => {
    const { onSaved, result } = setup(422, { title: 'Refusée.', status: 422, errors: { options: ['Options en double.'] } });
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.form.formState.errors.options?.message).toBe('Options en double.'));
    expect(result.current.form.getValues('text')).toBe('Quel outil ?');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('gives only the sentence when the service is down', async () => {
    const { result } = setup(502, { title: "L'API des sondages est injoignable.", status: 502 });
    await act(() => result.current.submit());
    await waitFor(() => expect(result.current.refusal).toBe("L'API des sondages est injoignable."));
    expect(result.current.form.formState.errors.options).toBeUndefined();
  });
  it('does not call the server when the form is invalid', async () => {
    const { onSaved, result } = setup(201, SAMPLE_SURVEY);
    act(() => result.current.form.setValue('text', ''));
    await act(() => result.current.submit());
    expect(result.current.form.formState.errors.text?.message).toBe('Saisissez le libellé.');
    expect(onSaved).not.toHaveBeenCalled();
  });
});

describe('useQuestionForm: saved, an existing question', () => {
    it('saves an existing question with a PUT, not a new one', async () => {
    const { result } = setup(201, SAMPLE_SURVEY, 'q-9');
    const calls: string[] = [];
    server.use(http.put('/api/v1/surveys/:surveyId/questions/:questionId', ({ params }) => {
      calls.push(String(params.questionId));
      return HttpResponse.json(SAMPLE_SURVEY);
    }));
    await act(() => result.current.submit());
    expect(calls).toEqual(['q-9']);
  });

});