import { useState } from 'react';

/** The reordering a screen offers: what it does with the new order (saves it). A rejection puts the rows back. */
export interface ReorderCapability {
  onMove: (_order: string[]) => void | Promise<void>;
}

/** The rows in their current order, what to announce and show, and the move itself. */
export interface Reorder<T> {
  rows: T[];
  /** What a screen reader hears after a move: « Poire déplacé en position 1 sur 3 ». */
  announce: string;
  /** Why the last move was refused; null when it was not. */
  error: string | null;
  move: (_next: string[], _id: string) => void;
}

const SEPARATOR: string = '\u0000';
const NOT_SAVED: string = "Le nouvel ordre n'a pas été enregistré.";

interface OrderState {
  order: string[];
  /** The keys of the rows of the screen this order was made from: when they change, the screen has its own idea of the order. */
  source: string;
}

/**
 * The order of the rows of a reorderable table. A move shows at once, is reported to the screen (`onMove`) and announced; if
 * the screen refuses it, the previous order comes back and the refusal is shown. When the rows of the screen come in another
 * order (it saved and read again), that order wins.
 */
export function useReorder<T>(_rows: T[], _rowKey: (_row: T) => string, _rowLabel: ((_row: T) => string) | undefined, _capability: ReorderCapability | undefined): Reorder<T> {
  const keys: string[] = _rows.map(_rowKey);
  const source: string = keys.join(SEPARATOR);
  const [state, setState] = useState<OrderState>({ order: keys, source });
  const [announce, setAnnounce] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const order: string[] = state.order;
  if (state.source !== source) setState({ order: keys, source });
  const byKey: Map<string, T> = new Map<string, T>(_rows.map((_r: T): [string, T] => [_rowKey(_r), _r]));
  const move = (_next: string[], _id: string): void => {
    const row: T | undefined = byKey.get(_id);
    setState({ order: _next, source });
    setError(null);
    setAnnounce(`${row && _rowLabel ? _rowLabel(row) : _id} déplacé en position ${_next.indexOf(_id) + 1} sur ${_next.length}`);
    const refused = (_e: unknown): void => {
      setState({ order, source });
      setAnnounce('');
      setError(_e instanceof Error && _e.message ? _e.message : NOT_SAVED);
    };
    try {
      void Promise.resolve(_capability?.onMove(_next)).catch(refused);
    } catch (_e: unknown) {
      refused(_e);
    }
  };
  const sameOrder: boolean = order.join(SEPARATOR) === source;
  const rows: T[] = sameOrder ? _rows : order.flatMap((_k: string): T[] => (byKey.has(_k) ? [byKey.get(_k) as T] : []));
  return { rows, announce, error, move };
}
