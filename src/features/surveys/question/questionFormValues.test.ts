import { SAMPLE_SURVEY } from '../../../api/mocks';
import type { Survey } from '../survey';
import { emptyQuestionValues, toQuestionValues } from './questionFormValues';

type SurveyQuestion = Survey['pages'][number]['questions'][number];

function questionOf(_number: number): SurveyQuestion {
  const found: SurveyQuestion | undefined = SAMPLE_SURVEY.pages.flatMap((_page) => _page.questions).find((_q) => _q.number === _number);
  if (!found) throw new Error(`Question ${_number} is missing from the sample survey.`);
  return found;
}

describe('emptyQuestionValues', () => {
  it('starts a free-text, optional question on the given page', () => {
    expect(emptyQuestionValues('page-9')).toEqual({
      text: '', help: '', type: 'free-text', options: ['', ''], pageId: 'page-9', required: false, conditions: [],
    });
  });
});

describe('toQuestionValues', () => {
  it('gives a missing help as an empty text', () => {
    expect(toQuestionValues(questionOf(1)).help).toBe('');
  });

  it('keeps the options, one per field', () => {
    expect(toQuestionValues(questionOf(2)).options).toEqual(['Indépendant', 'Salarié']);
  });

  it('keeps the page, the required flag and the conditions', () => {
    const values = toQuestionValues(questionOf(3));
    expect(values.pageId).toBe(questionOf(3).pageId);
    expect(values.required).toBe(true);
    expect(values.help).toBe('En quelques mots');
    expect(values.conditions).toEqual([
      { sourceQuestionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', expectedValue: 'Indépendant', effect: 'visibility' },
    ]);
  });

  it('keeps the effect of a condition', () => {
    const question: SurveyQuestion = { ...questionOf(3), conditions: [{ sourceQuestionId: 'q-2', expectedValue: 'Salarié', effect: 'requirement' }] };
    expect(toQuestionValues(question).conditions[0]?.effect).toBe('requirement');
  });

});