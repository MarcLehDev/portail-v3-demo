const SURVEY_DURATION_DAYS: number = 30;
const PARIS_DAY: Intl.DateTimeFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' });

/** The first and last day of a survey, as the form holds them (yyyy-MM-dd, Paris days). */
export interface SurveyDates {
  startDate: string;
  endDate: string;
}

/** The dates a new survey starts with: today (Paris day) and thirty days later, the last day being included. */
export function defaultSurveyDates(_now: Date): SurveyDates {
  const startDate: string = PARIS_DAY.format(_now);
  const [year = 0, month = 1, day = 1] = startDate.split('-').map(Number);
  const end: Date = new Date(Date.UTC(year, month - 1, day + SURVEY_DURATION_DAYS));
  return { startDate, endDate: end.toISOString().slice(0, 10) };
}
