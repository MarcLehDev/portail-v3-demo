import { formatDateLabel } from './dateLabel';

describe('formatDateLabel', () => {
  it('writes the weekday, day, month and year in French, capitalised like the current portal', () => {
    expect(formatDateLabel(new Date('2026-12-15T10:00:00Z'))).toBe('Mardi 15 Décembre 2026');
  });

  it('reads the day in Paris, not in UTC: 23:30 UTC on the 14th is already the 15th', () => {
    expect(formatDateLabel(new Date('2026-12-14T23:30:00Z'))).toBe('Mardi 15 Décembre 2026');
  });
});
