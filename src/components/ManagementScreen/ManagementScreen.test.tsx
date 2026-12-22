import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementScreen, type ManagementScreenProps } from './ManagementScreen';
import type { Column } from '../ManagementTable/ManagementTable';

interface Item {
  id: string;
  name: string;
}

const ROWS: Item[] = [{ id: 'a', name: 'Pomme' }, { id: 'b', name: 'Poire' }];
const COLUMNS: Column<Item>[] = [{ id: 'name', header: 'Nom', cell: (_r: Item) => _r.name }];

function renderScreen(_overrides: Partial<ManagementScreenProps<Item>> = {}): void {
  const props: ManagementScreenProps<Item> = {
    title: 'Fruits', caption: 'Fruits du verger', columns: COLUMNS, rows: ROWS,
    rowKey: (_r: Item) => _r.id, rowLabel: (_r: Item) => _r.name, empty: 'Aucun fruit.', ..._overrides,
  };
  render(<ManagementScreen {...props} />);
}

describe('ManagementScreen frame', () => {
  it('names the screen by its title and shows its note', () => {
    renderScreen({ note: 'Les fruits du verger.' });
    expect(screen.getByRole('heading', { level: 1, name: 'Fruits' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Fruits' })).toBeTruthy();
    expect(screen.getByText('Les fruits du verger.')).toBeTruthy();
  });

  it('announces the loading, with no table, while the rows are not there', () => {
    renderScreen({ rows: undefined });
    expect(screen.getByRole('status').textContent).toBe('Chargement…');
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('shows the table, and no loading, once the rows are there', () => {
    renderScreen();
    expect(screen.getByRole('table', { name: 'Fruits du verger' })).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the empty sentence when there is no row', () => {
    renderScreen({ rows: [] });
    expect(screen.getByText('Aucun fruit.')).toBeTruthy();
  });
});

describe('ManagementScreen errors', () => {
  it('announces a loading error instead of the loading, and retries on request', async () => {
    const onRetry = vi.fn();
    renderScreen({ rows: undefined, error: 'La liste est indisponible.', onRetry });
    expect(screen.getByRole('alert').textContent).toContain('La liste est indisponible.');
    expect(screen.queryByRole('status')).toBeNull();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('offers no retry when the screen gives no way to retry', () => {
    renderScreen({ rows: undefined, error: 'Indisponible.' });
    expect(screen.queryByRole('button', { name: 'Réessayer' })).toBeNull();
  });

  it('announces the error of an action and keeps the table', () => {
    renderScreen({ actionError: "Cet appareil n'est plus connecté." });
    expect(screen.getByRole('alert').textContent).toBe("Cet appareil n'est plus connecté.");
    expect(screen.getByRole('table')).toBeTruthy();
  });
});
