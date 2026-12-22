import { useState } from 'react';
import type { ManagementCapabilities, RowCapabilities } from './managementTypes';
import type { SheetMode } from '../SheetDialog/sheetTypes';

/** The sheet that is open: how it was reached, and the row it is about (null for an addition). */
export interface SheetOpening<T> {
  mode: SheetMode;
  row: T | null;
}

/** What a screen draws from its capabilities. */
export interface ScreenCapabilities<T> {
  /** The button of the header, with what a click does; undefined when the screen cannot add. */
  add: { label?: string; onAdd: () => void } | undefined;
  /** The capabilities of the rows, with every `true` turned into the opening of the sheet. */
  rows: RowCapabilities<T>;
  /** The sheet to draw, or null. */
  opening: SheetOpening<T> | null;
  closeSheet: () => void;
}

type RowHandler<T> = true | ((_row: T) => void) | undefined;

function handler<T>(_declared: RowHandler<T>, _open: (_row: T) => void): ((_row: T) => void) | undefined {
  return _declared === true ? _open : _declared;
}

/** Turns the capabilities a screen declared into what it draws, and keeps the state of its sheet. */
export function useScreenCapabilities<T>(_capabilities: ManagementCapabilities<T>): ScreenCapabilities<T> {
  const [opening, setOpening] = useState<SheetOpening<T> | null>(null);
  const open = (_mode: SheetMode, _row: T | null): void => setOpening({ mode: _mode, row: _row });
  const add = _capabilities.add;
  return {
    add: add ? { label: add.label, onAdd: add.onAdd ?? ((): void => open('add', null)) } : undefined,
    rows: {
      edit: handler(_capabilities.edit, (_row: T): void => open('edit', _row)),
      duplicate: handler(_capabilities.duplicate, (_row: T): void => open('duplicate', _row)),
      delete: _capabilities.delete,
    },
    opening,
    closeSheet: (): void => setOpening(null),
  };
}
