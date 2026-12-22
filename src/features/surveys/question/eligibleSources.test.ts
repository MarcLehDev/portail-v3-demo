import { SAMPLE_SURVEY } from '../../../api/mocks';
import type { Survey } from '../survey';
import { eligibleSources } from './eligibleSources';

const PAGE_1: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const PAGE_2: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
const Q1: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const Q2: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
const Q3: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3';

function numbers(_survey: Survey, _editedId: string | null, _pageId: string): number[] {
  return eligibleSources(_survey, _editedId, _pageId).map((_question) => _question.number);
}

describe('eligibleSources: editing a question', () => {
  it('offers the closed choice placed before Q3', () => {
    expect(numbers(SAMPLE_SURVEY, Q3, PAGE_2)).toEqual([2]);
  });

  it('offers nothing to Q2: Q1 is free text and a question is not its own source', () => {
    expect(numbers(SAMPLE_SURVEY, Q2, PAGE_1)).toEqual([]);
  });

  it('never offers a free-text question', () => {
    expect(numbers(SAMPLE_SURVEY, Q3, PAGE_2)).not.toContain(1);
  });

  it('gives nothing for a question the survey does not hold', () => {
    expect(numbers(SAMPLE_SURVEY, 'inconnue', PAGE_2)).toEqual([]);
  });
});

describe('eligibleSources: creating a question', () => {
  it('offers Q2 for a question added at the end of page 2', () => {
    expect(numbers(SAMPLE_SURVEY, null, PAGE_2)).toEqual([2]);
  });

  it('offers Q2 for a question added at the end of page 1 (it comes after Q2)', () => {
    expect(numbers(SAMPLE_SURVEY, null, PAGE_1)).toEqual([2]);
  });

  it('gives nothing for an unknown page', () => {
    expect(numbers(SAMPLE_SURVEY, null, 'inconnue')).toEqual([]);
  });
});
describe('eligibleSources: pages out of order', () => {
  it('follows the rank of the pages, not their order in the array', () => {
    const shuffled: Survey = { ...SAMPLE_SURVEY, pages: [...SAMPLE_SURVEY.pages].reverse() };
    expect(numbers(shuffled, Q3, PAGE_2)).toEqual([2]);
    expect(numbers(shuffled, Q1, PAGE_1)).toEqual([]);
  });
});