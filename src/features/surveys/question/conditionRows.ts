import type { QuestionValues } from './questionSchema';

export type ConditionRow = QuestionValues['conditions'][number];

const EMPTY_ROW: ConditionRow = { sourceQuestionId: '', expectedValue: '', effect: 'visibility' };

/** A new row: no source, no expected answer yet, the question is shown or hidden by it. */
export function addConditionRow(_rows: ConditionRow[]): ConditionRow[] {
  return [..._rows, { ...EMPTY_ROW }];
}

/** The rows without the one at `_index`. */
export function removeConditionRow(_rows: ConditionRow[], _index: number): ConditionRow[] {
  return _rows.filter((_row : ConditionRow, index:number) : boolean => index !== _index);
}

/**
 * The rows with the source of one of them changed. The expected answer belongs to the source:
 * it is emptied, or the server would receive an answer the new source does not offer.
 * Choosing the source the row already has changes nothing.
 */
export function changeConditionSource(_rows: ConditionRow[], _index: number, _sourceQuestionId: string): ConditionRow[] {
  return _rows.map((_row: ConditionRow, index: number): ConditionRow =>
    index === _index && _row.sourceQuestionId !== _sourceQuestionId ? { ..._row, sourceQuestionId: _sourceQuestionId, expectedValue: '' } : _row,
  );
}