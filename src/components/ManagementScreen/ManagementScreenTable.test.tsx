import { render, screen } from '@testing-library/react';
import { ManagementScreen, type ManagementScreenProps } from './ManagementScreen';
import type { Column } from '../ManagementTable/ManagementTable';

interface Item {
  id: string;
  name: string;
}

const ROWS: Item[] = [{ id: 'a', name: 'Pomme' }, { id: 'b', name: 'Poire' }];
const COLUMNS: Column<Item>[] = [{ id: 'name', header: 'Nom', cell: (_r: Item) => _r.name }];

function renderScreen(_overrides: Partial<ManagementScreenProps<Item>>): void {
  const props: ManagementScreenProps<Item> = {
    title: 'Fruits', caption: 'Fruits du verger', columns: COLUMNS, rows: ROWS, rowKey: (_r: Item) => _r.id,
    rowLabel: (_r: Item) => _r.name, empty: 'Aucun fruit.', ..._overrides,
  };
  render(<ManagementScreen {...props} />);
}

describe('ManagementScreen passes the table options on', () => {
  it('groups the rows when the screen declares groups', () => {
    renderScreen({ groupBy: () => 'x', groupOrder: [{ key: 'x', label: 'Fruits mûrs' }], groupUnit: ['fruit', 'fruits'] });
    expect(screen.getByRole('rowgroup', { name: /Fruits mûrs.*2 fruits/ })).toBeTruthy();
  });

  it('draws a handle per row, named after the row, when the screen can reorder', () => {
    renderScreen({ capabilities: { reorder: { onMove: vi.fn() } } });
    expect(screen.getByRole('button', { name: 'Déplacer Poire : glisser, ou Alt et flèches' })).toBeTruthy();
  });

  it('draws no handle when the screen cannot reorder', () => {
    renderScreen({});
    expect(screen.queryByRole('button', { name: /Déplacer/ })).toBeNull();
  });
});
