import { SAMPLE_SURVEY } from '../../../api/mocks';
import type { Survey } from '../survey';
import { dropOnPage, dropOnRow, stepDestination } from './placement';

type Question = Survey['pages'][number]['questions'][number];

function question(_id: string, _pageId: string): Question {
  return { id: _id, number: 1, text: _id, type: 'free-text', typeLabel: 'Texte libre', required: false, pageId: _pageId, options: [], conditions: [], dependencies: [], targets: [] };
}

/** Page p3: q3 q4 q5 q6; page p4: q7; page p9: empty. */
const SURVEY: Survey = {
  ...SAMPLE_SURVEY,
  pages: [
    { id: 'p3', title: 'Trois', rank: 1, questions: ['q3', 'q4', 'q5', 'q6'].map((_id: string) => question(_id, 'p3')) },
    { id: 'p4', title: 'Quatre', rank: 2, questions: [question('q7', 'p4')] },
    { id: 'p9', title: 'Neuf', rank: 3, questions: [] },
  ],
};

describe('dropOnRow', () => {
  it('upper half: before the row', () => {
    expect(dropOnRow(SURVEY, 'q4', false)).toEqual({ pageId: 'p3', beforeQuestionId: 'q4' });
  });

  it('lower half: before the next row of the page', () => {
    expect(dropOnRow(SURVEY, 'q4', true)).toEqual({ pageId: 'p3', beforeQuestionId: 'q5' });
  });

  it('lower half of the last row of a page: at the end of the page', () => {
    expect(dropOnRow(SURVEY, 'q6', true)).toEqual({ pageId: 'p3', beforeQuestionId: null });
  });

  it('an unknown row gives no destination', () => {
    expect(dropOnRow(SURVEY, 'nope', true)).toBeNull();
  });
});

describe('dropOnPage', () => {
  it('a page with questions: before its first one', () => {
    expect(dropOnPage(SURVEY, 'p4')).toEqual({ pageId: 'p4', beforeQuestionId: 'q7' });
  });

  it('an empty page: at its end', () => {
    expect(dropOnPage(SURVEY, 'p9')).toEqual({ pageId: 'p9', beforeQuestionId: null });
  });

  it('an unknown page gives no destination', () => {
    expect(dropOnPage(SURVEY, 'nope')).toBeNull();
  });
});

describe('stepDestination', () => {
  it('down inside a page: before the question after the next one', () => {
    expect(stepDestination(SURVEY, 'q4', 1)).toEqual({ pageId: 'p3', beforeQuestionId: 'q6' });
  });

  it('down from the last question of a page: at the top of the next page', () => {
    expect(stepDestination(SURVEY, 'q6', 1)).toEqual({ pageId: 'p4', beforeQuestionId: 'q7' });
  });

  it('up inside a page: before the previous question', () => {
    expect(stepDestination(SURVEY, 'q4', -1)).toEqual({ pageId: 'p3', beforeQuestionId: 'q3' });
  });

  it('up from the first question of a page: at the end of the previous page', () => {
    expect(stepDestination(SURVEY, 'q7', -1)).toEqual({ pageId: 'p3', beforeQuestionId: null });
  });

  it('nothing above the first question, nothing below the last', () => {
    expect(stepDestination(SURVEY, 'q3', -1)).toBeNull();
    expect(stepDestination(SURVEY, 'q7', 1)).toBeNull();
  });
});
