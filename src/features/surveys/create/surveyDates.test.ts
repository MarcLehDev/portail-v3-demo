import { defaultSurveyDates } from './surveyDates';

describe('defaultSurveyDates', () => {
  it('starts today and ends thirty days later', () => {
    expect(defaultSurveyDates(new Date('2026-12-15T10:00:00Z'))).toEqual({ startDate: '2026-12-15', endDate: '2027-01-14' });
  });

  it('takes the Paris day, not the UTC day: 23:30 UTC is already the next day in Paris', () => {
    expect(defaultSurveyDates(new Date('2026-12-15T23:30:00Z')).startDate).toBe('2026-12-16');
  });

  it('counts calendar days across a month and a daylight saving change', () => {
    expect(defaultSurveyDates(new Date('2026-03-10T12:00:00Z'))).toEqual({ startDate: '2026-03-10', endDate: '2026-04-09' });
  });
});
