import type { KeyboardEvent } from 'react';
import { moveAmongVisible } from '../../home/layout';

/** What the handle of a row needs of the keyboard. */
export interface RowKeyboard {
  onKeyDown: (_event: KeyboardEvent<HTMLElement>, _id: string) => void;
}

function arrowDelta(_key: string): number {
  if (_key === 'ArrowUp') return -1;
  return _key === 'ArrowDown' ? 1 : 0;
}

/**
 * Moves a row by one place with Alt + ArrowUp or Alt + ArrowDown on its handle (the arrows alone stay the browser's).
 * Stops at the borders. `onMove` receives the new order and the id of the row; it is not called when the row cannot move.
 */
export function useRowKeyboard(_order: string[], _onMove: (_next: string[], _id: string) => void): RowKeyboard {
  const onKeyDown = (_event: KeyboardEvent<HTMLElement>, _id: string): void => {
    const delta: number = arrowDelta(_event.key);
    if (!_event.altKey || delta === 0) return;
    _event.preventDefault();
    const next: string[] = moveAmongVisible(_order, [], _id, delta);
    if (next.join() !== _order.join()) _onMove(next, _id);
  };
  return { onKeyDown };
}
