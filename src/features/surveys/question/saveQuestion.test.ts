import { http, HttpResponse } from 'msw';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveyRefusedError } from '../survey';
import type { QuestionValues } from './questionSchema';
import { saveQuestion } from './saveQuestion';

const VALUES: QuestionValues = {
  text: 'Quel outil ?', help: '', type: 'closed-choice', options: ['Excel', 'Access'], pageId: 'page-1', required: true,
  conditions: [{ sourceQuestionId: 'q-2', expectedValue: 'Salarié', effect: 'visibility' }],
};
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
let sent: unknown;
let url: string;

function fakeBff(_method: 'post' | 'put', _status: number, _body: unknown): void {
  sent = undefined;
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http[_method]('/api/v1/surveys/:surveyId/questions/:questionId?', async ({ request }) => {
      sent = await request.json();
      url = new URL(request.url).pathname;
      return HttpResponse.json(_body as object, { status: _status, headers: PROBLEM_JSON });
    }),
  );
}

describe('saveQuestion: the request', () => {
  it('adds with a POST: page and question, options split, empty help as null', async () => {
    fakeBff('post', 201, SAMPLE_SURVEY);
    await saveQuestion({ surveyId: 's-1', questionId: null, values: VALUES });
    expect(url).toBe('/api/v1/surveys/s-1/questions');
    expect(sent).toEqual({ pageId: 'page-1', question: {
      text: 'Quel outil ?', help: null, type: 'closed-choice', options: ['Excel', 'Access'], required: true, conditions: VALUES.conditions,
    } });
  });

  it('saves with a PUT on the question, without the page', async () => {
    fakeBff('put', 200, SAMPLE_SURVEY);
    await expect(saveQuestion({ surveyId: 's-1', questionId: 'q-9', values: VALUES })).resolves.toEqual(SAMPLE_SURVEY);
    expect(url).toBe('/api/v1/surveys/s-1/questions/q-9');
    expect(sent).toHaveProperty('options', ['Excel', 'Access']);
    expect(sent).not.toHaveProperty('pageId');
  });

  it('sends no options for a type that has none', async () => {
    fakeBff('post', 201, SAMPLE_SURVEY);
    await saveQuestion({ surveyId: 's-1', questionId: null, values: { ...VALUES, type: 'scale' } });
    expect(sent).toHaveProperty('question.options', []);
  });
});

describe('saveQuestion: a refusal', () => {
  it('keeps the field messages of a 422', async () => {
    fakeBff('post', 422, { title: 'La question est refusée.', status: 422, errors: { options: ['Options en double.'] } });
    const error: unknown = await saveQuestion({ surveyId: 's-1', questionId: null, values: VALUES }).catch((_e: unknown) => _e);
    expect(error).toBeInstanceOf(SurveyRefusedError);
    expect((error as SurveyRefusedError).message).toBe('La question est refusée.');
    expect((error as SurveyRefusedError).fieldErrors).toEqual({ options: ['Options en double.'] });
  });
 it('gives only the sentence when the survey service is down', async () => {
    fakeBff('post', 502, { title: "L'API des sondages est injoignable.", status: 502 });
    const error: unknown = await saveQuestion({ surveyId: 's-1', questionId: null, values: VALUES }).catch((_e: unknown) => _e);
    expect((error as SurveyRefusedError).message).toBe("L'API des sondages est injoignable.");
    expect((error as SurveyRefusedError).fieldErrors).toEqual({});
  });
});

describe('saveQuestion: the options', () => {
  it('sends the filled options only, trimmed, in the order of the fields', async () => {
    fakeBff('post', 201, SAMPLE_SURVEY);
    await saveQuestion({ surveyId: 's-1', questionId: null, values: { ...VALUES, options: [' Excel ', '', 'Access'] } });
    expect(sent).toHaveProperty('question.options', ['Excel', 'Access']);
  });
});