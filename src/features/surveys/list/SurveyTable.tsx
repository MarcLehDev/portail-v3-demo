import { flexRender, type Header, type Row } from '@tanstack/react-table';
import type { JSX } from 'react';
import type { SURVEY_FEATURES } from './surveyColumns';
import { useSurveyTable } from './useSurveyTable';
import type { SurveyListItem, SurveySort } from './surveySort';

type SurveyHeader = Header<typeof SURVEY_FEATURES, SurveyListItem, unknown>;
type SurveyRow = Row<typeof SURVEY_FEATURES, SurveyListItem>;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;
const ARROW = { asc: '▲', desc: '▼' } as const;

function HeaderCell({ header }: { header: SurveyHeader }): JSX.Element {
  if (!header.column.getCanSort()) return <th scope="col"><span className="sr-only">{flexRender(header.column.columnDef.header, header.getContext())}</span></th>;
  const direction = header.column.getIsSorted();
  return (
    <th scope="col" aria-sort={direction ? ARIA_SORT[direction] : undefined}>
      <button type="button" className="tri-entete" onClick={header.column.getToggleSortingHandler()}>
        {flexRender(header.column.columnDef.header, header.getContext())}
        {direction ? <span className="tri-sens" aria-hidden="true">{ARROW[direction]}</span> : null}
      </button>
    </th>
  );
}

function BodyRow({ row }: { row: SurveyRow }): JSX.Element {
  return (
    <tr>
      {row.getAllCells().map((_cell) => (
        <td key={_cell.id} className={_cell.column.id === 'actions' ? 'actions-ligne' : undefined}>{flexRender(_cell.column.columnDef.cell, _cell.getContext())}</td>
      ))}
    </tr>
  );
}

interface SurveyTableProps {
  rows: SurveyListItem[];
  /** The sort currently applied by the server. */
  sort: SurveySort;
  /** Called with the sort the user chose by clicking a header. */
  onSortChange: (_next: SurveySort) => void;
}

/** The list of surveys: sortable headers (a second click reverses), dense rows; the server does the sorting. */
export function SurveyTable({ rows, sort, onSortChange }: SurveyTableProps): JSX.Element {
  const table = useSurveyTable(rows, sort, onSortChange);
  return (
    <div className="gestion">
      <table className="tableau">
        <caption className="sr-only">Sondages</caption>
        <thead>
          {table.getHeaderGroups().map((_group) => (
            <tr key={_group.id}>{_group.headers.map((_h: SurveyHeader) => <HeaderCell key={_h.id} header={_h} />)}</tr>
          ))}
        </thead>
        <tbody>{table.getRowModel().rows.map((_row: SurveyRow) => <BodyRow key={_row.id} row={_row} />)}</tbody>
      </table>
    </div>
  );
}
