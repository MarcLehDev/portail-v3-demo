import type { JSX, ReactNode } from 'react';
import type { Column } from './ManagementTable';
import type { SortDirection } from './sortRows';

const ARIA_SORT: Record<SortDirection, 'ascending' | 'descending'> = { asc: 'ascending', desc: 'descending' };
const ARROW: Record<SortDirection, string> = { asc: '▲', desc: '▼' };

interface HeaderCellProps<T> {
  column: Column<T>;
  direction: SortDirection | null;
  onSort: (_columnId: string) => void;
}

/** The header of a column: a button that sorts when the column declares `sortValue`, with the direction in `aria-sort`. */
export function HeaderCell<T>({ column, direction, onSort }: HeaderCellProps<T>): JSX.Element {
  const label: ReactNode = column.hiddenHeader ? <span className="sr-only">{column.header}</span> : column.header;
  if (!column.sortValue) return <th scope="col">{label}</th>;
  return (
    <th scope="col" aria-sort={direction ? ARIA_SORT[direction] : undefined}>
      <button type="button" className="tri-entete" onClick={(): void => onSort(column.id)}>
        {label}
        {direction ? <span className="tri-sens" aria-hidden="true">{ARROW[direction]}</span> : null}
      </button>
    </th>
  );
}
