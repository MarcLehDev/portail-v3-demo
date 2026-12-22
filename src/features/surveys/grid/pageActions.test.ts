import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { deletePage, insertPage, movePage, renamePage } from './pageActions';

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
    http.post('/api/v1/surveys/:surveyId/pages', answer),
    http.put('/api/v1/surveys/:surveyId/pages/:pageId', answer),
    http.put('/api/v1/surveys/:surveyId/pages/:pageId/position', answer),
    http.delete('/api/v1/surveys/:surveyId/pages/:pageId', answer),
  );
}

describe('pageActions', () => {
  beforeEach(fakeBff);

  it('inserts a page after another with a POST on /pages', async () => {
    await expect(insertPage({ surveyId: 's-1', afterPageId: 'p-1', title: 'Fin' })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url, sent]).toEqual(['POST', '/api/v1/surveys/s-1/pages', { afterPageId: 'p-1', title: 'Fin' }]);
  });

  it('renames a page with a PUT on the page', async () => {
    await expect(renamePage({ surveyId: 's-1', pageId: 'p-1', title: 'Début' })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url, sent]).toEqual(['PUT', '/api/v1/surveys/s-1/pages/p-1', { title: 'Début' }]);
  });

  it('deletes a page with a DELETE on the page', async () => {
    await expect(deletePage({ surveyId: 's-1', pageId: 'p-1' })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url]).toEqual(['DELETE', '/api/v1/surveys/s-1/pages/p-1']);
  });

  it('moves a page with a PUT on /position: the offset', async () => {
    await expect(movePage({ surveyId: 's-1', pageId: 'p-1', offset: -1 })).resolves.toEqual(SAMPLE_SURVEY);
    expect([method, url, sent]).toEqual(['PUT', '/api/v1/surveys/s-1/pages/p-1/position', { offset: -1 }]);
  });
});
