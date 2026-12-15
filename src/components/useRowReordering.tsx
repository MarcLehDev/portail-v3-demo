import type { HTMLAttributes } from 'react';
import type { Column } from './ManagementTable';
import { RowHandle } from './RowHandle';
import { useRowDrag } from './useRowDrag';
import { useRowKeyboard } from './useRowKeyboard';

/** What the table draws to let its rows be reordered: the handle column, and the props of each row. */
export interface RowReordering<T> {
  columns: Column<T>[];
  rowProps: (_row: T) => HTMLAttributes<HTMLTableRowElement>;
}

interface ReorderingInput<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (_row: T) => string;
  rowLabel: ((_row: T) => string) | undefined;
  move: (_next: string[], _id: string) => void;
  /** False while a sort or groups are active: a manual order means nothing then, so no handle is drawn. */
  enabled: boolean;
}

/** Wires the drag and the keyboard to the rows. The hooks run every time; the handles only when `enabled`. */
export function useRowReordering<T>(_input: ReorderingInput<T>): RowReordering<T> {
  const { columns, rows, rowKey, rowLabel, move, enabled } = _input;
  const order: string[] = rows.map(rowKey);
  const drag = useRowDrag(order, move);
  const keyboard = useRowKeyboard(order, move);
  if (!enabled) return { columns, rowProps: (): HTMLAttributes<HTMLTableRowElement> => ({}) };
  const handle: Column<T> = {
    id: 'poignee', header: 'Déplacer', hiddenHeader: true, className: 'poignee',
    cell: (_row: T) => (
      <RowHandle label={`Déplacer ${rowLabel ? rowLabel(_row) : 'la ligne'} : glisser, ou Alt et flèches`} drag={drag.handleProps(rowKey(_row))}
        onKeyDown={(_e): void => keyboard.onKeyDown(_e, rowKey(_row))} />
    ),
  };
  const rowProps = (_row: T): HTMLAttributes<HTMLTableRowElement> => {
    const key: string = rowKey(_row);
    const side: string = drag.mark?.target === key ? (drag.mark.after ? 'drop-after' : 'drop-before') : '';
    return { ...drag.rowProps(key), className: side || undefined };
  };
  return { columns: [handle, ...columns], rowProps };
}
