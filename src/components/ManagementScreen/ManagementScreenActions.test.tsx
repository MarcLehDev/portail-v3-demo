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

function renderScreen(_overrides: Partial<ManagementScreenProps<Item>>): void {
  const props: ManagementScreenProps<Item> = {
    title: 'Fruits', caption: 'Fruits du verger', columns: COLUMNS, rows: ROWS,
    rowKey: (_r: Item) => _r.id, rowLabel: (_r: Item) => _r.name, empty: 'Aucun fruit.', ..._overrides,
  };
  render(<ManagementScreen {...props} />);
}

describe('ManagementScreen add', () => {
  it('draws « Ajouter » in the header only when the capability is enabled', () => {
    renderScreen({});
    expect(screen.queryByRole('button', { name: 'Ajouter' })).toBeNull();
  });

  it('names the header button « Ajouter » when the screen gives no other word', () => {
    renderScreen({ capabilities: { add: { onAdd: vi.fn() } } });
    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeTruthy();
  });

  it('calls onAdd from the header button, named by the screen when it wants', async () => {
    const onAdd = vi.fn();
    renderScreen({ capabilities: { add: { label: 'Ajouter un fruit', onAdd } } });
    await userEvent.setup().click(screen.getByRole('button', { name: 'Ajouter un fruit' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe('ManagementScreen row actions', () => {
  it('adds an Actions column, not drawn, only when a row can have an action', () => {
    renderScreen({ capabilities: { edit: (): void => undefined } });
    expect(screen.getByRole('columnheader', { name: 'Actions' }).querySelector('.sr-only')).not.toBeNull();
  });

  it('adds no column when the screen has no row action', () => {
    renderScreen({});
    expect(screen.getAllByRole('columnheader')).toHaveLength(1);
  });

  it('deletes a row after the confirmation, then closes the confirmation', async () => {
    const onDelete = vi.fn();
    renderScreen({ capabilities: { delete: { consequence: 'Cela supprime le fruit.', confirmWhen: () => true, onDelete } } });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Supprimer Poire' }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(onDelete).toHaveBeenCalledWith(ROWS[1]);
    expect(screen.queryByText('Cela supprime le fruit.')).toBeNull();
  });

  it('asks for one row at a time', async () => {
    renderScreen({ capabilities: { delete: { consequence: 'Cela supprime.', confirmWhen: () => true, onDelete: vi.fn() } } });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Supprimer Pomme' }));
    await user.click(screen.getByRole('button', { name: 'Supprimer Poire' }));
    expect(screen.getAllByText('Cela supprime.')).toHaveLength(1);
  });
});
