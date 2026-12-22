import { validateSheet } from './validateSheet';
import type { SheetField } from './sheetTypes';

const NAME: SheetField = { name: 'nom', label: 'Nom', kind: 'text', required: true, maxLength: 5 };
const CODE: SheetField = { name: 'code', label: 'Code', kind: 'text', pattern: { test: /^[A-Z]+$/, message: 'Que des majuscules.' } };

describe('validateSheet required', () => {
  it('refuses an empty required field, with a message that names it', () => {
    expect(validateSheet([NAME], { nom: '' })).toEqual({ nom: 'Le champ « Nom » est obligatoire.' });
  });

  it('refuses a required field that holds only spaces', () => {
    expect(validateSheet([NAME], { nom: '   ' }).nom).toBe('Le champ « Nom » est obligatoire.');
  });

  it('treats a missing value as empty', () => {
    expect(validateSheet([NAME], {}).nom).toBe('Le champ « Nom » est obligatoire.');
  });

  it('accepts an empty field that is not required', () => {
    expect(validateSheet([CODE], { code: '' })).toEqual({});
  });
});

describe('validateSheet length and pattern', () => {
  it('refuses a text longer than maxLength, and accepts one of exactly maxLength', () => {
    expect(validateSheet([NAME], { nom: 'abcdef' }).nom).toBe('Le champ « Nom » ne doit pas dépasser 5 caractères.');
    expect(validateSheet([NAME], { nom: 'abcde' })).toEqual({});
  });

  it('refuses a filled value that does not match the pattern, with the message of the field', () => {
    expect(validateSheet([CODE], { code: 'ab' })).toEqual({ code: 'Que des majuscules.' });
    expect(validateSheet([CODE], { code: 'AB' })).toEqual({});
  });

  it('reports one message per field, the required one first', () => {
    const errors = validateSheet([NAME, CODE], { nom: '', code: 'x' });
    expect(Object.keys(errors)).toEqual(['nom', 'code']);
  });

  it('keeps a field valid without a rule', () => {
    expect(validateSheet([{ name: 'note', label: 'Note', kind: 'textarea' }], { note: 'x'.repeat(500) })).toEqual({});
  });
});
