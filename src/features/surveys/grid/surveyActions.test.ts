import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveyRefusedError, SurveyUpstreamError } from '../survey';
import type { SurveyHeaderValues } from '../create/surveyHeaderSchema';
import { deleteSurvey, updateSurvey } from './surveyActions';

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
const VALUES: SurveyHeaderValues = { title: 'Habitudes', description: '', startDate: '2026-10-14', endDate: '2026-11-14', active: true, showGdpr: false };
let sent: unknown;
let url: string;

beforeEach(() => {
  sent = undefined;
  server.use(http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })));
});

describe('updateSurvey', () => {
  it('puts the header on the survey, an empty description as null', async () => {
    server.use(http.put('/api/v1/surveys/:surveyId', async ({ request }) => {
      sent = await request.json();
      url = new URL(request.url).pathname;
      return HttpResponse.json(SAMPLE_SURVEY);
    }));
    await expect(updateSurvey({ surveyId: 's-1', values: VALUES })).resolves.toEqual(SAMPLE_SURVEY);
    expect(url).toBe('/api/v1/surveys/s-1');
    expect(sent).toEqual({ title: 'Habitudes', description: null, startDate: '2026-10-14', endDate: '2026-11-14', active: true, showGdpr: false });
  });

  it('keeps the field messages of a 422', async () => {
    server.use(http.put('/api/v1/surveys/:surveyId', () => HttpResponse.json({ title: 'Refusé.', status: 422, errors: { endDate: ['Trop tôt.'] } }, { status: 422, headers: PROBLEM_JSON })));
    const error: unknown = await updateSurvey({ surveyId: 's-1', values: VALUES }).catch((_e: unknown) => _e);
    expect(error).toBeInstanceOf(SurveyRefusedError);
    expect((error as SurveyRefusedError).fieldErrors).toEqual({ endDate: ['Trop tôt.'] });
  });
});

describe('deleteSurvey', () => {
  it('sends a DELETE on the survey and resolves on a 204', async () => {
    server.use(http.delete('/api/v1/surveys/:surveyId', ({ request }) => {
      url = new URL(request.url).pathname;
      return new HttpResponse(null, { status: 204 });
    }));
    await expect(deleteSurvey('s-1')).resolves.toBeUndefined();
    expect(url).toBe('/api/v1/surveys/s-1');
  });

  it('throws the failure of the survey service and deletes nothing it knows of', async () => {
    server.use(http.delete('/api/v1/surveys/:surveyId', () => HttpResponse.json({ title: 'Injoignable.', status: 502, stateMayHaveChanged: true }, { status: 502, headers: PROBLEM_JSON })));
    const error: unknown = await deleteSurvey('s-1').catch((_e: unknown) => _e);
    expect(error).toBeInstanceOf(SurveyUpstreamError);
    expect((error as SurveyUpstreamError).stateMayHaveChanged).toBe(true);
  });
});
