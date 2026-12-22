import { placeNear } from '../../home/layout';
import { useTileDrag, type DropMark, type HandleDragProps, type TileDragProps } from '../../home/useTileDrag';

/** What the table needs of the drag and drop of its rows: the mark to draw and the props to spread. */
export interface RowDrag {
  mark: DropMark | null;
  /** Props of the handle of a row: pressing it makes the row draggable. */
  handleProps: (_id: string) => HandleDragProps;
  /** Props of a row (draggable once armed, over and drop). */
  rowProps: (_id: string) => TileDragProps;
}

/**
 * Native drag and drop of the rows of a table (ADR glisser-deposer-natif), on the same gesture as the tiles of the home:
 * the handle arms its row, the destination is before or after the row aimed at. A row takes the whole width, so the
 * choice is made on the height only (`_fullWidth`). `onMove` receives the new order and the id of the row that moved; it
 * is not called when the order does not change (a drop on the row itself).
 */
export function useRowDrag(_order: string[], _onMove: (_next: string[], _id: string) => void): RowDrag {
  const drag = useTileDrag((_id: string, _target: string, _after: boolean): void => {
    const next: string[] = placeNear(_order, _id, _target, _after);
    if (next.join() !== _order.join()) _onMove(next, _id);
  });
  return { mark: drag.mark, handleProps: drag.handleProps, rowProps: (_id: string): TileDragProps => drag.tileProps(_id, true) };
}
