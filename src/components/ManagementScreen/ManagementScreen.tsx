import { useState, type JSX } from 'react';
import { ManagementTable, type Column } from '../ManagementTable/ManagementTable';
import type { ManagementCapabilities, RowCapabilities, RowRules } from './managementTypes';
import type { GroupDefinition } from '../ManagementTable/ManagementTable';
import { RowActions } from './RowActions/RowActions';
import { SheetDialog } from '../SheetDialog/SheetDialog';
import type { SheetConfig } from '../SheetDialog/sheetTypes';
import { useScreenCapabilities, type ScreenCapabilities } from './useScreenCapabilities';


export interface ManagementScreenProps<T> {
  title: string;
  /** Sentence under the title; not drawn when absent. */
  note?: string;
  /** Name of the table for assistive technology. */
  caption: string;
  columns: Column<T>[];
  /** The rows once loaded; undefined while they are loading. */
  rows: T[] | undefined;
  rowKey: (_row: T) => string;
  /** Name of a row for assistive technology, appended to the word of each of its buttons. */
  rowLabel?: (_row: T) => string;
  empty: string;
  /** Message when the rows could not be loaded. */
  error?: string | null;
  /** Reads the rows again; « Réessayer » is drawn only with it. */
  onRetry?: () => void;
  /** Message when an action (deleting) was refused; the sheet shows its own refusals. */
  actionError?: string | null;
  /** True while an action runs: the confirmation waits. */
  pending?: boolean;
  capabilities?: ManagementCapabilities<T>;
  rules?: RowRules<T>;
  /** Draws the rows in groups: the group of a row. Needs `groupOrder`. */
  groupBy?: (_row: T) => string;
  groupOrder?: GroupDefinition[];
  groupUnit?: [string, string];
  /** The sheet of the screen, opened by « Ajouter », « Modifier » and « Dupliquer » when they have no handler of their own. */
  sheet?: SheetConfig<T>;
}

function hasRowActions<T>(_rows: RowCapabilities<T>, _rules: RowRules<T> | undefined): boolean {
  return Boolean(_rows.edit ?? _rows.duplicate ?? _rows.delete ?? _rules?.extraActions);
}

/** The column of actions of a screen: the confirmation of one row at a time, closed once the deletion is confirmed. */
function useActionsColumn<T>(_props: ManagementScreenProps<T>, _capabilities: RowCapabilities<T>): Column<T>[] {
  const [askingKey, setAskingKey] = useState<string | null>(null);
  const { rules, rowKey, rowLabel, pending = false } = _props;
  if (!hasRowActions(_capabilities, rules)) return _props.columns;
  const onDelete = _capabilities.delete?.onDelete;
  const closing: RowCapabilities<T> = onDelete && _capabilities.delete
    ? { ..._capabilities, delete: { ..._capabilities.delete, onDelete: (_row: T): void => { onDelete(_row); setAskingKey(null); } } }
    : _capabilities;
  const actions: Column<T> = {
    id: 'actions', header: 'Actions', hiddenHeader: true, className: 'actions-ligne',
    cell: (_row: T) => <RowActions row={_row} rowKey={rowKey} rowLabel={rowLabel} capabilities={closing} rules={rules} askingKey={askingKey} pending={pending} onAsk={setAskingKey} />,
  };
  return [..._props.columns, actions];
}

function Header({ title, add }: { title: string; add: ScreenCapabilities<unknown>['add'] }): JSX.Element {
  return (
    <div className="entete-page">
      <h1>{title}</h1>
      {add ? <div className="actions"><button type="button" className="btn" onClick={add.onAdd}>{add.label ?? 'Ajouter'}</button></div> : null}
    </div>
  );
}

function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }): JSX.Element {
  return (
    <p className="erreur" role="alert">
      {message}
      {onRetry ? <> <button type="button" className="lien-action" onClick={onRetry}>Réessayer</button></> : null}
    </p>
  );
}

/**
 * The frame of a management screen: title, header actions, note, loading, errors with « Réessayer », the table with the
 * actions its screen enabled, and the sheet (add, modify, duplicate). The screen declares columns, capabilities, rules and
 * the fields of its sheet; it writes none of the frame.
 */
export function ManagementScreen<T>(_props: ManagementScreenProps<T>): JSX.Element {
  const { title, note, caption, rows, rowKey, rowLabel, empty, error, onRetry, actionError, sheet, groupBy, groupOrder, groupUnit } = _props;
  const screen: ScreenCapabilities<T> = useScreenCapabilities(_props.capabilities ?? {});
  const columns: Column<T>[] = useActionsColumn(_props, screen.rows);
  return (
    <section className="gestion" aria-label={title}>
      <Header title={title} add={screen.add} />
      {note ? <p className="note">{note}</p> : null}
      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
      {actionError ? <ErrorBanner message={actionError} /> : null}
      {rows === undefined && !error ? <p className="note" role="status">Chargement…</p> : null}
      {rows ? <ManagementTable caption={caption} columns={columns} rows={rows} rowKey={rowKey} rowLabel={rowLabel} empty={empty} groupBy={groupBy} groupOrder={groupOrder} groupUnit={groupUnit} reorder={_props.capabilities?.reorder} /> : null}
      {sheet && screen.opening ? <SheetDialog sheet={sheet} mode={screen.opening.mode} row={screen.opening.row} onClose={screen.closeSheet} /> : null}
    </section>
  );
}
