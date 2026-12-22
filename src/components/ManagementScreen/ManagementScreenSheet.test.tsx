import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementScreen, type ManagementScreenProps } from './ManagementScreen';
import type { Column } from '../ManagementTable/ManagementTable';
import { fruitSheet, POMME, type Fruit } from '../../test/sheetKit';

const COLUMNS: Column<Fruit>[] = [{ id: 'name', header: 'Nom', cell: (_r: Fruit) => _r.name }];

function renderScreen(_overrides: Partial<ManagementScreenProps<Fruit>> = {}): void {
  const props: ManagementScreenProps<Fruit> = {
    title: 'Fruits', caption: 'Fruits du verger', columns: COLUMNS, rows: [POMME], rowKey: (_r: Fruit) => _r.id,
    rowLabel: (_r: Fruit) => _r.name, empty: 'Aucun fruit.', sheet: fruitSheet(),
    capabilities: { add: {}, edit: true, duplicate: true }, ..._overrides,
  };
  render(<ManagementScreen {...props} />);
}

describe('ManagementScreen sheet', () => {
  it('opens an empty sheet from « Ajouter »', async () => {
    renderScreen();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Ajouter' }));
    expect(screen.getByRole('dialog', { name: 'Ajouter un fruit' })).toBeTruthy();
    expect((screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement).value).toBe('');
  });

  it('opens the sheet of the row from « Modifier »', async () => {
    renderScreen();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Modifier Pomme' }));
    expect(screen.getByRole('dialog', { name: 'Modifier le fruit' })).toBeTruthy();
    expect((screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement).value).toBe('Pomme');
  });

  it('opens a prefilled addition from « Dupliquer »', async () => {
    renderScreen();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Dupliquer Pomme' }));
    expect(screen.getByRole('dialog', { name: 'Dupliquer le fruit' })).toBeTruthy();
    expect((screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement).value).toBe('Pomme');
  });
});

describe('ManagementScreen sheet closing', () => {
  it('removes the sheet once it is closed, and can open it again', async () => {
    renderScreen();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Ajouter' }));
    await user.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Ajouter' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('saves through the sheet of the screen, then closes it', async () => {
    const sheet = fruitSheet();
    renderScreen({ sheet });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Modifier Pomme' }));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(sheet.onSave).toHaveBeenCalledWith({ nom: 'Pomme', type: 'b' }, POMME);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

});

describe('ManagementScreen own handlers', () => {
  it('calls the handler of an action instead of opening the sheet', async () => {
    const onEdit = vi.fn();
    renderScreen({ capabilities: { edit: onEdit } });
    await userEvent.setup().click(screen.getByRole('button', { name: 'Modifier Pomme' }));
    expect(onEdit).toHaveBeenCalledWith(POMME);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('calls the own handler of a capability instead of opening the sheet', async () => {
    const onAdd = vi.fn();
    renderScreen({ capabilities: { add: { onAdd } } });
    await userEvent.setup().click(screen.getByRole('button', { name: 'Ajouter' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
