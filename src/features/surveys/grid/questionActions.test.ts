import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { deleteQuestion, placeQuestion, setQuestionRequired } from './questionActions';

let method: string;
let url: string;
let sent: unknown;

function fakeBff(): void {
  const answer = async ({ request }: { request: Request }): Promise<Response> => {
    method = request.method;
    url = new URL(request.url).pathname;
    sent = request.method === 'DELETE' ? undefined : await request.json();
    return HttpResponse.json(SAMPLE_SURVEY);
  };
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId/required', answer),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId/position', answer),
    http.delete('/api/v1/surveys/:surveyId/questions/:questionId', answer),
  );
}

describe('questionActions', () => {
  beforeEach(fakeBff);

  it('marks a question required with a PUT on /required', async () => {
    await expect(setQuestionRequired({ surveyId: 's-1', questionId: 'q-1', required: true })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url, sent]).toEqual(['PUT', '/api/v1/surveys/s-1/questions/q-1/required', { required: true }]);
  });

  it('sends the unticked value too', async () => {
    await setQuestionRequired({ surveyId: 's-1', questionId: 'q-1', required: false });
    expect(sent).toEqual({ required: false });
  });

  it('deletes a question with a DELETE on the question', async () => {
    await expect(deleteQuestion({ surveyId: 's-1', questionId: 'q-1' })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url]).toEqual(['DELETE', '/api/v1/surveys/s-1/questions/q-1']);
  });

  it('places a question with a PUT on /position: the page and the question it goes before', async () => {
    await expect(placeQuestion({ surveyId: 's-1', questionId: 'q-1', pageId: 'p-2', beforeQuestionId: 'q-5' })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url, sent]).toEqual(['PUT', '/api/v1/surveys/s-1/questions/q-1/position', { pageId: 'p-2', beforeQuestionId: 'q-5' }]);
  });
});
