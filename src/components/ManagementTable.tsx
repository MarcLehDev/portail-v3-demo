import { useId, type HTMLAttributes, type JSX, type ReactNode } from 'react';
import { GroupHeader } from './GroupHeader';
import { groupRows, OTHER_GROUP, type RowGroup } from './groupRows';
import { HeaderCell } from './HeaderCell';
import { useReorder, type Reorder, type ReorderCapability } from './useReorder';
import { useRowReordering, type RowReordering } from './useRowReordering';
import { useSort } from './useSort';

/** One column of a management table: its header, what its cell shows for a row, and an optional class for its cells. */
export interface Column<T> {
  id: string;
  header: string;
  cell: (_row: T) => ReactNode;
  className?: string;
  /** True for a column whose header only names it for assistive technology (the actions): kept in the page but not drawn. */
  hiddenHeader?: boolean;
  /** Makes the header a button that sorts the table by this value (ascending, descending, original order); no value, no button. */
  sortValue?: (_row: T) => string | number;
}

/** A group the screen declares: the value its rows share (what `groupBy` returns) and the title drawn for it. */
export interface GroupDefinition {
  key: string;
  label: string;
}

interface ManagementTableProps<T> {
  /** Name of the table for assistive technology; not drawn. */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (_row: T) => string;
  /** Sentence shown instead of the table when there is no row. */
  empty: string;
  /** With `groupOrder`, draws the rows in groups: the value of a row that says which group it belongs to. */
  groupBy?: (_row: T) => string;
  /** The groups, in the order they are drawn; one with no row is not drawn, a row of another value goes to « Autres », last. */
  groupOrder?: GroupDefinition[];
  /** Singular and plural of the rows in the count of a group; « ligne » and « lignes » when absent. */
  groupUnit?: [string, string];
  /** Draws a handle on each row to reorder them (drag, or Alt + arrows); off while a sort or groups are on. */
  reorder?: ReorderCapability;
  /** Name of a row for assistive technology: the handle and the announcement of a move. */
  rowLabel?: (_row: T) => string;
}

interface BodyProps<T> {
  columns: Column<T>[];
  rowKey: (_row: T) => string;
  rowProps: (_row: T) => HTMLAttributes<HTMLTableRowElement>;
}

function BodyRows<T>({ rows, columns, rowKey, rowProps }: BodyProps<T> & { rows: T[] }): JSX.Element {
  return (
    <>
      {rows.map((_row: T) => (
        <tr key={rowKey(_row)} {...rowProps(_row)}>
          {columns.map((_column: Column<T>) => <td key={_column.id} className={_column.className}>{_column.cell(_row)}</td>)}
        </tr>
      ))}
    </>
  );
}

const DEFAULT_UNIT: [string, string] = ['ligne', 'lignes'];
const OTHER_LABEL: string = 'Autres';

interface GroupedProps<T> extends BodyProps<T> {
  groups: RowGroup<T>[];
  definitions: GroupDefinition[];
  unit: [string, string];
}

/** One body per group, named by its title line so that a screen reader announces « Contact, 2 adresses » on entering it. */
function GroupedBodies<T>({ groups, definitions, unit, ...body }: GroupedProps<T>): JSX.Element {
  const idPrefix: string = useId();
  return (
    <>
      {groups.map((_group: RowGroup<T>) => {
        const id: string = `${idPrefix}-${_group.key}`;
        const title: string = _group.key === OTHER_GROUP ? OTHER_LABEL : (definitions.find((_d: GroupDefinition) => _d.key === _group.key)?.label ?? _group.key);
        return (
          <tbody key={_group.key} className="groupe-bloc" aria-labelledby={id}>
            <GroupHeader id={id} title={title} count={_group.rows.length} unit={unit} columnCount={body.columns.length} />
            <BodyRows rows={_group.rows} {...body} />
          </tbody>
        );
      })}
    </>
  );
}

/** The live region and the error of a reorderable table: what a screen reader hears, and why a move was refused. */
function ReorderMessages({ reorder }: { reorder: Reorder<unknown> }): JSX.Element {
  return (
    <>
      <p className="sr-only" role="status">{reorder.announce}</p>
      {reorder.error ? <p className="erreur" role="alert">{reorder.error}</p> : null}
    </>
  );
}

/**
 * The framed dense table of the management screens (the grammar of /Profil/ConnexionsIa): every screen that lists
 * things declares its columns and rows instead of writing a table. Cell classes come from gestion.css (principal,
 * secondaire, date, actions-ligne). Must sit inside an element of class « gestion ». Optional: sorting by the columns that
 * declare `sortValue`, groups (`groupBy`, `groupOrder`) and reordering (`reorder`).
 */
export function ManagementTable<T>(_props: ManagementTableProps<T>): JSX.Element {
  const { caption, columns, rows, rowKey, empty, groupBy, groupOrder, groupUnit, reorder, rowLabel } = _props;
  const manual: Reorder<T> = useReorder(rows, rowKey, rowLabel, reorder);
  const { sort, ordered, toggle } = useSort(columns, manual.rows);
  const groups: RowGroup<T>[] | null = groupBy && groupOrder ? groupRows(ordered, groupBy, groupOrder.map((_d: GroupDefinition) => _d.key)) : null;
  const canReorder: boolean = reorder !== undefined && sort === null && groups === null;
  const reordering: RowReordering<T> = useRowReordering({ columns, rows: ordered, rowKey, rowLabel, move: manual.move, enabled: canReorder });
  if (rows.length === 0) return <p className="note">{empty}</p>;
  const body: BodyProps<T> = { columns: reordering.columns, rowKey, rowProps: reordering.rowProps };
  return (
    <>
      {reorder ? <ReorderMessages reorder={manual} /> : null}
      <div className="tableau-cadre">
        <table className="tableau">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>{reordering.columns.map((_column: Column<T>) => <HeaderCell key={_column.id} column={_column} direction={sort?.columnId === _column.id ? sort.direction : null} onSort={toggle} />)}</tr>
          </thead>
          {groups && groupOrder
            ? <GroupedBodies groups={groups} definitions={groupOrder} unit={groupUnit ?? DEFAULT_UNIT} {...body} />
            : <tbody><BodyRows rows={ordered} {...body} /></tbody>}
        </table>
      </div>
    </>
  );
}
