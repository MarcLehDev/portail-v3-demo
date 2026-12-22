import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fruitSheet, renderDialog } from '../../test/sheetKit';

async function fillAndSave(_name: string): Promise<void> {
  const user = userEvent.setup();
  if (_name) await user.type(screen.getByLabelText('Nom', { exact: false }), _name);
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
}

describe('SheetDialog save', () => {
  it('saves the values of an addition, then closes', async () => {
    const sheet = fruitSheet();
    const { onClose } = renderDialog(sheet);
    await fillAndSave('Poire');
    expect(sheet.onSave).toHaveBeenCalledWith({ nom: 'Poire', type: 'a' }, null);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('refuses an invalid sheet: the message under the field, no save, the focus on that field', async () => {
    const sheet = fruitSheet();
    const { onClose } = renderDialog(sheet);
    await fillAndSave('');
    expect(within(screen.getByRole('dialog')).getByRole('alert').textContent).toContain('obligatoire');
    expect(sheet.onSave).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByLabelText('Nom', { exact: false }));
  });

  it('waits for the save: « Enregistrer » is disabled while it runs', async () => {
    let finish: () => void = () => undefined;
    const sheet = fruitSheet({ onSave: () => new Promise<void>((_resolve) => { finish = _resolve; }) });
    renderDialog(sheet);
    await fillAndSave('Poire');
    expect((screen.getByRole('button', { name: 'Enregistrer' }) as HTMLButtonElement).disabled).toBe(true);
    finish();
  });
});

describe('SheetDialog refused save', () => {
  it('shows the refusal in the sheet, keeps it open and keeps the entry', async () => {
    const sheet = fruitSheet({ onSave: vi.fn().mockRejectedValue(new Error('Ce nom existe déjà.')) });
    const { onClose } = renderDialog(sheet);
    await fillAndSave('Poire');
    expect((await screen.findByRole('alert')).textContent).toBe('Ce nom existe déjà.');
    expect(onClose).not.toHaveBeenCalled();
    expect((screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement).value).toBe('Poire');
  });

  it('gives a plain sentence when the refusal has no message of its own', async () => {
    renderDialog(fruitSheet({ onSave: vi.fn().mockRejectedValue('boom') }));
    await fillAndSave('Poire');
    expect((await screen.findByRole('alert')).textContent).toBe("L'enregistrement a échoué. Réessayez.");
  });
});

describe('SheetDialog after a refusal', () => {
  it('lets the user try again: the button is enabled again once the refusal is shown', async () => {
    renderDialog(fruitSheet({ onSave: vi.fn().mockRejectedValue(new Error('Refusé.')) }));
    await fillAndSave('Poire');
    await screen.findByRole('alert');
    expect((screen.getByRole('button', { name: 'Enregistrer' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('removes the previous refusal as soon as the user saves again', async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error('Refusé.')).mockReturnValueOnce(new Promise(() => undefined));
    renderDialog(fruitSheet({ onSave }));
    await fillAndSave('Poire');
    await screen.findByRole('alert');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('never lets the browser submit the form by itself', () => {
    renderDialog(fruitSheet());
    const form: HTMLFormElement | null = screen.getByRole('dialog').querySelector('form');
    expect(form && fireEvent.submit(form)).toBe(false);
  });
});
