import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import type { SurveyHeaderValues } from './surveyHeaderSchema';
import { useSurveyForm } from './useSurveyForm';

const VALID: SurveyHeaderValues = { title: 'Essai', description: '', startDate: '2026-12-01', endDate: '2026-12-31', active: true, showGdpr: false };

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}

function fakeBff(_status: number, _body: object): void {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys', () => HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } })),
  );
}

async function submitWith(_patch: Partial<SurveyHeaderValues>) {
  const onCreated = vi.fn();
  const { result } = renderHook(() => {
    const hook = useSurveyForm(onCreated);
    return { ...hook, errors: hook.form.formState.errors };
  }, { wrapper });
  act(() => result.current.form.reset({ ...VALID, ..._patch }));
  await act(() => result.current.submit());
  return { onCreated, result };
}

describe('useSurveyForm', () => {
  it('hands over the id of the created survey', async () => {
    fakeBff(201, SAMPLE_SURVEY);
    const { onCreated } = await submitWith({});
    expect(onCreated).toHaveBeenCalledWith(SAMPLE_SURVEY.id);
  });

  it('sends nothing when the schema refuses, and says why under the field', async () => {
    const { onCreated, result } = await submitWith({ title: '' });
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.errors.title?.message).toBe('Saisissez un titre.');
  });

  it('places the server messages under their fields and leaves a question key out', async () => {
    fakeBff(422, { title: 'Refusé.', status: 422, errors: { endDate: ['Fin trop tardive.'], 'conditions[0]': ['Sans objet.'] } });
    const { onCreated, result } = await submitWith({});
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.errors.endDate?.message).toBe('Fin trop tardive.');
    expect(Object.keys(result.current.errors)).toEqual(['endDate']);
    expect(result.current.refusal).toBe('Refusé.');
  });

  it('starts with today and thirty days later in the date fields', () => {
    const { result } = renderHook(() => useSurveyForm(vi.fn()), { wrapper });
    const { startDate, endDate } = result.current.form.getValues();
    expect(startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(endDate).getTime() - new Date(startDate).getTime()).toBe(30 * 24 * 3600 * 1000);
  });
});