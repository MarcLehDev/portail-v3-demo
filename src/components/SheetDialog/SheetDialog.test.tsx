import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fruitSheet, POMME, renderDialog } from '../../test/sheetKit';

function nameInput(): HTMLInputElement {
  return screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement;
}

describe('SheetDialog modes', () => {
  it('opens as a modal dialog named by the title of its mode', () => {
    renderDialog(fruitSheet());
    expect(screen.getByRole('dialog', { name: 'Ajouter un fruit' })).toBeTruthy();
  });

  it('opens an addition empty, with a select on its first option', () => {
    renderDialog(fruitSheet());
    expect(nameInput().value).toBe('');
    expect((screen.getByLabelText('Type') as HTMLSelectElement).value).toBe('a');
  });

  it('opens a modification prefilled, and saves it with the row being modified', async () => {
    const sheet = fruitSheet();
    renderDialog(sheet, 'edit', POMME);
    expect(screen.getByRole('dialog', { name: 'Modifier le fruit' })).toBeTruthy();
    expect(nameInput().value).toBe('Pomme');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(sheet.onSave).toHaveBeenCalledWith({ nom: 'Pomme', type: 'b' }, POMME);
  });

  it('opens a duplication prefilled, and saves it with no row being modified', async () => {
    const sheet = fruitSheet();
    renderDialog(sheet, 'duplicate', POMME);
    expect(screen.getByRole('dialog', { name: 'Dupliquer le fruit' })).toBeTruthy();
    expect(nameInput().value).toBe('Pomme');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(sheet.onSave).toHaveBeenCalledWith({ nom: 'Pomme', type: 'b' }, null);
  });
});

describe('SheetDialog closing', () => {
  it('closes on « Annuler » without saving', async () => {
    const sheet = fruitSheet();
    const { onClose } = renderDialog(sheet);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Annuler' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(sheet.onSave).not.toHaveBeenCalled();
  });

  it('closes on « Fermer » in the header', async () => {
    const { onClose } = renderDialog(fruitSheet());
    await userEvent.setup().click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when the browser closes the dialog by itself (Escape)', () => {
    const { onClose } = renderDialog(fruitSheet());
    fireEvent(screen.getByRole('dialog'), new Event('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
