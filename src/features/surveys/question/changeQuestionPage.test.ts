import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { changeQuestionPage } from './changeQuestionPage';
import { SurveyRefusedError, SurveyUpstreamError } from '../survey';

let sent: unknown;
let url: string;

function fakeBff(_status: number, _body: unknown): void {
  sent = undefined;
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId/page', async ({ request }) => {
      sent = await request.json();
      url = new URL(request.url).pathname;

      return HttpResponse.json(_body as object, { status: _status });
    }),
  );
}

describe('changeQuestionPage: the request', () => {
  it('puts the target page on the question and resolves with the survey read again', async () => {
    fakeBff(200, SAMPLE_SURVEY);
    await expect(changeQuestionPage({ surveyId: 's-1', questionId: 'q-9', pageId: 'page-2' })).resolves.toEqual(SAMPLE_SURVEY);
    expect(url).toBe('/api/v1/surveys/s-1/questions/q-9/page');
    expect(sent).toEqual({ pageId: 'page-2' });
  });
});

describe('changeQuestionPage: a failure of the survey service', () => {
  it('carries the survey read again and whether the state may have changed', async () => {
    fakeBff(502, { title: "L'API des sondages est injoignable.", status: 502, survey: SAMPLE_SURVEY, stateMayHaveChanged: true });
    const error: unknown = await changeQuestionPage({ surveyId: 's-1', questionId: 'q-9', pageId: 'page-2' }).catch((_e: unknown) => _e);
    expect(error).toBeInstanceOf(SurveyUpstreamError);
    expect((error as SurveyUpstreamError).message).toBe("L'API des sondages est injoignable.");
    expect((error as SurveyUpstreamError).survey).toEqual(SAMPLE_SURVEY);
    expect((error as SurveyUpstreamError).stateMayHaveChanged).toBe(true);
  });
});

describe('changeQuestionPage: a refusal', () => {
  it('keeps the field messages of a 422 and is not an upstream failure', async () => {
    fakeBff(422, { title: 'Le déplacement est refusé.', status: 422, errors: { pageId: ['La source passerait après sa cible.'] } });
    const error: unknown = await changeQuestionPage({ surveyId: 's-1', questionId: 'q-9', pageId: 'page-2' }).catch((_e: unknown) => _e);
    expect(error).toBeInstanceOf(SurveyRefusedError);
    expect(error).not.toBeInstanceOf(SurveyUpstreamError);
    expect((error as SurveyRefusedError).message).toBe('Le déplacement est refusé.');
    expect((error as SurveyRefusedError).fieldErrors).toEqual({ pageId: ['La source passerait après sa cible.'] });
  });
});