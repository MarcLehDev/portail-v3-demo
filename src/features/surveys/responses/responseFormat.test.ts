import { describe, expect, it } from 'vitest';
import { SAMPLE_SURVEY_RESPONSES } from '../../../api/mocks';
import { filterAnswers, formatDay, formatMoment, formatPercent, formatScore, formatShortMoment } from './responseFormat';

const ANSWERS = SAMPLE_SURVEY_RESPONSES.responses;
const FREE = SAMPLE_SURVEY_RESPONSES.freeTextQuestions;

describe('formatPercent', () => {
  it('writes a whole percent without decimals', () => expect(formatPercent(50)).toBe('50 %'));
  it('keeps one decimal with the French comma', () => expect(formatPercent(33.3)).toBe('33,3 %'));
});

describe('formatScore', () => {
  it('writes the average out of 5', () => expect(formatScore(4.25)).toBe('4,3 / 5'));
  it('writes a dash without any scale answer', () => {
    expect(formatScore(null)).toBe('—');
    expect(formatScore(undefined)).toBe('—');
  });
});

describe('moments', () => {
  it('shows the short moment in Paris time (winter: UTC+1)', () => expect(formatShortMoment('2026-11-02T15:01:00Z')).toBe('02/11 16:01'));
  it('shows the full moment in Paris time (summer: UTC+2)', () => expect(formatMoment('2026-07-01T10:05:00Z')).toBe('01/07/2026 12:05'));
  it('turns a day into dd/MM/yyyy', () => expect(formatDay('2026-10-13')).toBe('13/10/2026'));
});

describe('filterAnswers', () => {
  it('keeps everything for a blank term', () => expect(filterAnswers(ANSWERS, FREE, '   ')).toHaveLength(2));
  it('keeps the answers whose free text contains the term, case ignored', () => {
    expect(filterAnswers(ANSWERS, FREE, 'SÉLESTAT').map((_a) => _a.sessionId)).toEqual(['session-1']);
  });
  it('finds a session, not a closed-choice answer', () => {
    expect(filterAnswers(ANSWERS, FREE, 'session-2')).toHaveLength(1);
    expect(filterAnswers(ANSWERS, FREE, 'Indépendant')).toHaveLength(0);
  });
});
