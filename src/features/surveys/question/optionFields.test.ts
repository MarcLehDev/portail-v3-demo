import { addOptionField, canRemoveOptionField, removeOptionField, setOptionField, withMinOptionFields } from './optionFields';

describe('optionFields: add and set', () => {
  it('adds an empty field at the end, without touching the list it was given', () => {
    const options: string[] = ['A', 'B'];
    expect(addOptionField(options)).toEqual(['A', 'B', '']);
    expect(options).toEqual(['A', 'B']);
  });

  it('replaces the text of one field only', () => {
    expect(setOptionField(['A', 'B', 'C'], 1, 'X')).toEqual(['A', 'X', 'C']);
  });
});

describe('optionFields: remove', () => {
  it('removes the field at the index', () => {
    expect(removeOptionField(['A', 'B', 'C'], 1)).toEqual(['A', 'C']);
  });

  it('keeps two fields: removing from a list of two changes nothing', () => {
    expect(removeOptionField(['A', 'B'], 0)).toEqual(['A', 'B']);
  });

  it('allows removing only above two fields', () => {
    expect(canRemoveOptionField(2)).toBe(false);
    expect(canRemoveOptionField(3)).toBe(true);
  });
});

describe('optionFields: padding', () => {
  it('pads the list with empty fields up to two', () => {
    expect(withMinOptionFields([])).toEqual(['', '']);
    expect(withMinOptionFields(['A'])).toEqual(['A', '']);
  });

  it('leaves a list of two or more as it is', () => {
    expect(withMinOptionFields(['A', 'B', 'C'])).toEqual(['A', 'B', 'C']);
  });
});
