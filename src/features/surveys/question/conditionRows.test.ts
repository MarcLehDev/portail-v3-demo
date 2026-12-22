import { addConditionRow, changeConditionSource, removeConditionRow, type ConditionRow } from './conditionRows';

const ROWS: ConditionRow[] = [
  { sourceQuestionId: 'q-2', expectedValue: 'Salarié', effect: 'visibility' },
  { sourceQuestionId: 'q-5', expectedValue: 'Oui', effect: 'requirement' },
];

describe('conditionRows: add and remove', () => {
  it('adds an empty row that shows or hides, without touching the list it was given', () => {
    expect(addConditionRow(ROWS)).toEqual([...ROWS, { sourceQuestionId: '', expectedValue: '', effect: 'visibility' }]);
    expect(ROWS).toHaveLength(2);
  });

  it('removes the row at the index', () => {
    expect(removeConditionRow(ROWS, 0)).toEqual([ROWS[1]]);
  });
});

describe('conditionRows: changing the source', () => {
  it('sets the new source and empties the expected answer of that row only', () => {
    const changed: ConditionRow[] = changeConditionSource(ROWS, 0, 'q-7');
    expect(changed[0]).toEqual({ sourceQuestionId: 'q-7', expectedValue: '', effect: 'visibility' });
    expect(changed[1]).toEqual(ROWS[1]);
  });

  it('keeps the expected answer when the same source is chosen again', () => {
    expect(changeConditionSource(ROWS, 0, 'q-2')[0]).toEqual(ROWS[0]);
  });
  describe('conditionRows: what the first tests do not pin', () => {
  it('removes the row asked for, not always the first', () => {
    expect(removeConditionRow(ROWS, 1)).toEqual([ROWS[0]]);
  });

  it('gives each added row its own object', () => {
    const rows: ConditionRow[] = addConditionRow(addConditionRow([]));
    expect(rows[0]).not.toBe(rows[1]);
  });

  it('keeps the effect of the row whose source changes', () => {
    expect(changeConditionSource(ROWS, 1, 'q-7')[1]).toEqual({ sourceQuestionId: 'q-7', expectedValue: '', effect: 'requirement' });
  });
});
});