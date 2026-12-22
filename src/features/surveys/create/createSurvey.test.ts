import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { createSurvey } from './createSurvey';
import { SurveyRefusedError } from '../survey';
import type { SurveyHeaderValues } from './surveyHeaderSchema';

const VALUES: SurveyHeaderValues = {
  title: 'Habitudes de travail',
  description: '',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  active: true,
  showGdpr: false,
};

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
let sent: unknown;

function fakeBff(_status: number, _body: unknown): void {
  sent = undefined;
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json(_body as object, { status: _status, headers: PROBLEM_JSON });
    }),
  );
}

async function refusal(): Promise<SurveyRefusedError> {
  const error: unknown = await createSurvey(VALUES).catch((_e: unknown) => _e);
  if (!(error instanceof SurveyRefusedError)) throw new Error('A SurveyRefusedError was expected.');
  return error;
}

describe('createSurvey', () => {
  it('gives the created survey', async () => {
    fakeBff(201, SAMPLE_SURVEY);
    await expect(createSurvey(VALUES)).resolves.toEqual(SAMPLE_SURVEY);
  });

  it('sends an empty description as null, as the contract says', async () => {
    fakeBff(201, SAMPLE_SURVEY);
    await createSurvey(VALUES);
    expect(sent).toEqual({ ...VALUES, description: null });
  });

  it('keeps the field messages of a refusal', async () => {
    fakeBff(422, { title: 'Le sondage est refusé.', status: 422, errors: { title: ['Titre déjà utilisé.'] } });
    const error: SurveyRefusedError = await refusal();
    expect(error.message).toBe('Le sondage est refusé.');
    expect(error.fieldErrors).toEqual({ title: ['Titre déjà utilisé.'] });
  });

  it('gives no field message when the survey service is down, only the sentence', async () => {
    fakeBff(502, { title: "L'API des sondages est injoignable.", status: 502 });
    const error: SurveyRefusedError = await refusal();
    expect(error.message).toBe("L'API des sondages est injoignable.");
    expect(error.fieldErrors).toEqual({});
  });
});
