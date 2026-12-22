import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { readSurvey } from './readSurvey';

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

describe('readSurvey', () => {
  it('resolves with the survey', async () => {
    server.use(http.get('/api/v1/surveys/:surveyId', () => HttpResponse.json(SAMPLE_SURVEY)));
    await expect(readSurvey('s-1')).resolves.toEqual(SAMPLE_SURVEY);
  });

  it('throws the sentence of the server when the survey is gone', async () => {
    server.use(http.get('/api/v1/surveys/:surveyId', () => HttpResponse.json({ title: "Ce sondage n'existe plus.", status: 404 }, { status: 404, headers: PROBLEM_JSON })));
    await expect(readSurvey('s-1')).rejects.toThrow("Ce sondage n'existe plus.");
  });

  it('says the survey service is unreachable when the server gave no sentence', async () => {
    server.use(http.get('/api/v1/surveys/:surveyId', () => new HttpResponse(null, { status: 502 })));
    await expect(readSurvey('s-1')).rejects.toThrow("L'API des sondages est injoignable.");
  });
});
