export type SortDirection = 'asc' | 'desc';

type SortValue = string | number;

const COLLATOR: Intl.Collator = new Intl.Collator('fr', { numeric: true });

function isEmpty(_value: SortValue): boolean {
  return _value === '';
}

function compareValues(_a: SortValue, _b: SortValue): number {
  if (typeof _a === 'number' && typeof _b === 'number') return _a - _b;
  return COLLATOR.compare(String(_a), String(_b));
}

/** Orders two values in the given direction; an empty value always goes after a filled one, so the direction never lifts it. */
function compareInDirection(_a: SortValue, _b: SortValue, _direction: SortDirection): number {
  if (isEmpty(_a) || isEmpty(_b)) return Number(isEmpty(_a)) - Number(isEmpty(_b));
  const order: number = compareValues(_a, _b);
  return _direction === 'asc' ? order : -order;
}

/**
 * Returns a sorted copy of the rows by the value each one gives. Without a direction the rows come back in their
 * original order (the third click of a column header). Equal values keep their original order.
 */
export function sortRows<T>(_rows: T[], _valueOf: (_row: T) => SortValue, _direction: SortDirection | null): T[] {
  if (_direction === null) return [..._rows];
  return [..._rows].sort((a: T, b: T) => compareInDirection(_valueOf(a), _valueOf(b), _direction));
}
