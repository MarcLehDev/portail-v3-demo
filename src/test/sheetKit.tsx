import { render } from '@testing-library/react';
import { SheetDialog } from '../components/SheetDialog/SheetDialog';
import type { SheetConfig, SheetMode } from '../components/SheetDialog/sheetTypes';

/** A row of the fake screens the sheet tests use. */
export interface Fruit {
  id: string;
  name: string;
  kind: string;
}

export const POMME: Fruit = { id: 'a', name: 'Pomme', kind: 'b' };

/** A sheet with a required name (10 characters at most) and a type, whose save is a spy that succeeds with nothing. */
export function fruitSheet(_overrides: Partial<SheetConfig<Fruit>> = {}): SheetConfig<Fruit> {
  return {
    fields: [
      { name: 'nom', label: 'Nom', kind: 'text', required: true, maxLength: 10 },
      { name: 'type', label: 'Type', kind: 'select', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Bêta' }] },
    ],
    titles: { add: 'Ajouter un fruit', edit: 'Modifier le fruit', duplicate: 'Dupliquer le fruit' },
    toValues: (_row: Fruit) => ({ nom: _row.name, type: _row.kind }),
    onSave: vi.fn().mockResolvedValue(undefined),
    ..._overrides,
  };
}

/** Opens the sheet in a mode and returns the spy of its closing. */
export function renderDialog(_sheet: SheetConfig<Fruit>, _mode: SheetMode = 'add', _row: Fruit | null = null): { onClose: () => void } {
  const onClose = vi.fn();
  render(<SheetDialog sheet={_sheet} mode={_mode} row={_row} onClose={onClose} />);
  return { onClose };
}
