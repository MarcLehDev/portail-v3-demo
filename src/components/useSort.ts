import { useMemo, useState } from 'react';
import type { Column } from './ManagementTable';
import { sortRows, type SortDirection } from './sortRows';

/** The sort that is active: the column, and the direction. */
export interface SortState {
  columnId: string;
  direction: SortDirection;
}

/** Click cycle of a header: ascending, descending, then back to the original order; another column starts ascending. */
function nextSort(_current: SortState | null, _columnId: string): SortState | null {
  if (_current?.columnId !== _columnId) return { columnId: _columnId, direction: 'asc' };
  return _current.direction === 'asc' ? { columnId: _columnId, direction: 'desc' } : null;
}

/** The sort of a table: the state, the rows in that order, and the click on a header. */
export function useSort<T>(_columns: Column<T>[], _rows: T[]): { sort: SortState | null; ordered: T[]; toggle: (_columnId: string) => void } {
  const [sort, setSort] = useState<SortState | null>(null);
  const sortValue = _columns.find((_c: Column<T>) => _c.id === sort?.columnId)?.sortValue;
  const ordered: T[] = useMemo(() => (sortValue && sort ? sortRows(_rows, sortValue, sort.direction) : _rows), [_rows, sortValue, sort]);
  return { sort, ordered, toggle: (_columnId: string): void => setSort((_s: SortState | null) => nextSort(_s, _columnId)) };
}
