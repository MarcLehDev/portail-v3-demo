import { cleanOptions, questionSchema, type QuestionValues } from "./questionSchema";

const VALID : QuestionValues ={
text: 'Quel est votre poste ?',
  help: '',
  type: 'free-text',
  options: [],
  pageId: 'page-1',
  required: false,
  conditions: [],

};

function messageFor(_patch: Partial<QuestionValues>, _field: string): string | undefined {
  const result = questionSchema.safeParse({ ...VALID, ..._patch });
  return result.success ? undefined : result.error.issues.find((_i) => _i.path[0] === _field)?.message;
}

describe('questionSchema: text, page and condition', () => {
  it('accepts a complete free-text question', () => {
    expect(questionSchema.safeParse(VALID).success).toBe(true);
  });

  it('refuses an empty or blank text', () => {
    expect(messageFor({ text: '   ' }, 'text')).toBe('Saisissez le libellé.');
  });

  it('accepts 500 characters in the text and refuses 501', () => {
    expect(messageFor({ text: 'a'.repeat(500) }, 'text')).toBeUndefined();
    expect(messageFor({ text: 'a'.repeat(501) }, 'text')).toBe('Le libellé ne dépasse pas 500 caractères.');
  });

  it('refuses a missing page and an unfinished condition', () => {
    expect(messageFor({ pageId: '' }, 'pageId')).toBe('Choisissez une page.');
    const unfinished = [{ sourceQuestionId: '', expectedValue: '', effect: 'visibility' as const }];
    expect(messageFor({ conditions: unfinished }, 'conditions')).toBe('Choisissez la question source.');
  });
});

describe('questionSchema: options of a closed choice', () => {
  const CLOSED: Partial<QuestionValues> = { type: 'closed-choice' };

  it('refuses a closed choice with fewer than two options', () => {
    expect(messageFor({ ...CLOSED, options: ['Oui'] }, 'options')).toBe('Saisissez au moins deux options.');
    expect(messageFor({ ...CLOSED, options: [' ', ''] }, 'options')).toBe('Saisissez au moins deux options.');
  });

  it('refuses two identical options', () => {
    expect(messageFor({ ...CLOSED, options: ['Oui', 'Oui'] }, 'options')).toBe('Les options doivent être distinctes.');
  });

  it('accepts two distinct options, commas and semicolons included', () => {
    expect(messageFor({ ...CLOSED, options: ['Oui, tout à fait', 'Non; jamais'] }, 'options')).toBeUndefined();
  });

  it('ignores the options of the other types', () => {
    expect(messageFor({ type: 'scale', options: ['Oui'] }, 'options')).toBeUndefined();
  });

  it('drops blank fields and trims each option, commas and semicolons kept', () => {
    expect(cleanOptions(['  Oui, peut-être ', '', 'Non;jamais '])).toEqual(['Oui, peut-être', 'Non;jamais']);
  });
 it('treats options that differ only by case as identical', () => {
    expect(messageFor({ ...CLOSED, options: ['Oui', 'oui'] }, 'options')).toBe('Les options doivent être distinctes.');
  });
});
