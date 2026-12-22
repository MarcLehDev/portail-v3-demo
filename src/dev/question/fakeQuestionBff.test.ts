import { SAMPLE_SURVEY } from '../../api/mocks';
import { installFakeQuestionBff, type QuestionScenario } from './fakeQuestionBff';

const WRITE: RequestInit = { method: 'PUT' };
const QUESTION: string = '/api/v1/surveys/s-1/questions/q-1';

async function call(_scenario: QuestionScenario, _path: string, _init?: RequestInit): Promise<Response> {
  const restore: () => void = installFakeQuestionBff(() => _scenario);
  try {
    return await globalThis.fetch(_path, _init);
  } finally {
    restore();
  }
}

describe('installFakeQuestionBff: answers', () => {
  it('accepts a write of a question with the survey', async () => {
    const response: Response = await call('accepted', QUESTION, WRITE);
    expect(await response.json()).toEqual(SAMPLE_SURVEY);
  });

  it('refuses with a 422 that names the fields and gives the survey back', async () => {
    const response: Response = await call('refused', '/api/v1/surveys/s-1/questions', { method: 'POST' });
    const body = (await response.json()) as { errors: Record<string, string[]>; survey: unknown };
    expect(response.status).toBe(422);
    expect(Object.keys(body.errors)).toEqual(['options', 'conditions[0]']);
    expect(body.survey).toEqual(SAMPLE_SURVEY);
  });

  it('says the survey service is down with a 502', async () => {
    expect((await call('unavailable', QUESTION, WRITE)).status).toBe(502);
  });
});

describe('installFakeQuestionBff: the rest', () => {
  it('gives an antiforgery token, and refuses any other call instead of reaching the network', async () => {
    expect(((await (await call('accepted', '/api/v1/antiforgery')).json()) as { token: string }).token).toBe('jeton');
    expect((await call('accepted', '/api/v1/surveys')).status).toBe(404);
  });

  it('puts the real fetch back, and reads the scenario at each call', async () => {
    const real: typeof globalThis.fetch = globalThis.fetch;
    let scenario: QuestionScenario = 'accepted';
    const restore: () => void = installFakeQuestionBff(() => scenario);
    expect((await globalThis.fetch(QUESTION, WRITE)).status).toBe(200);
    scenario = 'unavailable';
    expect((await globalThis.fetch(QUESTION, WRITE)).status).toBe(502);
    restore();
    expect(globalThis.fetch).toBe(real);
  });
});