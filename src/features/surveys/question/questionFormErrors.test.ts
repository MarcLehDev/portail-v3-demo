import { firstConditionError, placeQuestionErrors } from './questionFormErrors';

describe('placeQuestionErrors', () => {
  it('keeps the first message of a field the form holds', () => {
    expect(placeQuestionErrors({ text: ['Trop long.', 'Autre.'], options: ['En double.'] })).toEqual([
      { field: 'text', message: 'Trop long.' },
      { field: 'options', message: 'En double.' },
    ]);
  });

  it('writes a condition of the server in the notation of the form', () => {
    expect(placeQuestionErrors({ 'conditions[1]': ['Source placée après.'] })).toEqual([
      { field: 'conditions.1', message: 'Source placée après.' },
    ]);
  });

  it('leaves out a key the form does not hold, and an empty list of messages', () => {
    expect(placeQuestionErrors({ title: ['Hors sujet.'], help: [] })).toEqual([]);
  });

  it('keeps a sub-field of a condition', () => {
    expect(placeQuestionErrors({ 'conditions[0].expectedValue': ['Valeur inconnue.'] })).toEqual([
      { field: 'conditions.0.expectedValue', message: 'Valeur inconnue.' },
    ]);
  });
});

describe('firstConditionError', () => {
  it('gives nothing without an error', () => {
    expect(firstConditionError(undefined)).toBeUndefined();
  });

  it('gives the message of a row named by the server', () => {
    expect(firstConditionError([undefined, { message: 'Source placée après.', type: 'custom' }])).toBe('Source placée après.');
  });

  it('gives the message of a field of a row named by the schema', () => {
    expect(firstConditionError([{ sourceQuestionId: { message: 'Choisissez la question source.', type: 'too_small' } }])).toBe('Choisissez la question source.');
    expect(firstConditionError([{ expectedValue: { message: 'Choisissez la réponse attendue.', type: 'too_small' } }])).toBe('Choisissez la réponse attendue.');
  });

  it('gives the message of the list itself first', () => {
    const errors = Object.assign([{ message: 'Une ligne.', type: 'custom' }], { message: 'La liste.', type: 'custom' });
    expect(firstConditionError(errors)).toBe('La liste.');
  });
});