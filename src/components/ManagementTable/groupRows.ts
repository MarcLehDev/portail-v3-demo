/** The key of the group that gathers the rows whose group the screen did not declare. */
export const OTHER_GROUP: string = '__autres__';

/** A group of rows: its key, and its rows in the order they came in. */
export interface RowGroup<T> {
  key: string;
  rows: T[];
}

/**
 * Puts rows in groups, in the order the screen declared them. A declared group with no row is left out; the rows whose
 * group is not declared go to a last group, `OTHER_GROUP`, rather than disappearing.
 */
export function groupRows<T>(_rows: T[], _keyOf: (_row: T) => string, _order: string[]): RowGroup<T>[] {
  const byKey: Map<string, T[]> = new Map<string, T[]>();
  for (const row of _rows) {
    const declared: string = _order.includes(_keyOf(row)) ? _keyOf(row) : OTHER_GROUP;
    byKey.set(declared, [...(byKey.get(declared) ?? []), row]);
  }
  return [..._order, OTHER_GROUP]
    .filter((_key: string) => byKey.has(_key))
    .map((_key: string): RowGroup<T> => ({ key: _key, rows: byKey.get(_key) ?? [] }));
}
