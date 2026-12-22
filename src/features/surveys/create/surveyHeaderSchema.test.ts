import { surveyHeaderSchema, type SurveyHeaderValues } from './surveyHeaderSchema';

const VALID: SurveyHeaderValues = {
  title: 'Habitudes de travail',
  description: '',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  active: true,
  showGdpr: false,
};

function messageFor(_patch: Partial<SurveyHeaderValues>, _field: string): string | undefined {
  const result = surveyHeaderSchema.safeParse({ ...VALID, ..._patch });
  return result.success ? undefined : result.error.issues.find((_i) => _i.path[0] === _field)?.message;
}

describe('surveyHeaderSchema', () => {
  it('accepts a complete header', () => {
    expect(surveyHeaderSchema.safeParse(VALID).success).toBe(true);
  });

  it('refuses an empty title, and a blank one', () => {
    expect(messageFor({ title: '' }, 'title')).toBe('Saisissez un titre.');
    expect(messageFor({ title: '   ' }, 'title')).toBe('Saisissez un titre.');
  });

  it('accepts 200 characters in the title and refuses 201', () => {
    expect(messageFor({ title: 'a'.repeat(200) }, 'title')).toBeUndefined();
    expect(messageFor({ title: 'a'.repeat(201) }, 'title')).toBe('Le titre ne dépasse pas 200 caractères.');
  });

  it('refuses an end date before the start date, on the end date field', () => {
    expect(messageFor({ startDate: '2026-12-10', endDate: '2026-12-09' }, 'endDate')).toBe('La fin ne peut pas précéder le début.');
  });

  it('accepts a one-day survey: the end day is included', () => {
    expect(messageFor({ startDate: '2026-12-10', endDate: '2026-12-10' }, 'endDate')).toBeUndefined();
  });

  it('refuses a missing date', () => {
    expect(messageFor({ startDate: '' }, 'startDate')).toBe('Choisissez la date de début.');
    expect(messageFor({ endDate: '' }, 'endDate')).toBe('Choisissez la date de fin.');
  });

  it('reports only the missing end date, not also an order error', () => {
    const result = surveyHeaderSchema.safeParse({ ...VALID, endDate: '' });
    const messages: string[] = result.success ? [] : result.error.issues.filter((_i) => _i.path[0] === 'endDate').map((_i) => _i.message);
    expect(messages).toEqual(['Choisissez la date de fin.']);
  });
});