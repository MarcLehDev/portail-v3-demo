import { useState, type JSX } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SheetDialog } from './SheetDialog';
import { fruitSheet, renderDialog } from '../../test/sheetKit';
import type { SheetConfig } from './sheetTypes';
import type { Fruit } from '../../test/sheetKit';

function tokenSheet(_overrides: Partial<SheetConfig<Fruit>> = {}): SheetConfig<Fruit> {
  return fruitSheet({ onSave: vi.fn().mockResolvedValue('tok_123'), resultLabel: 'Jeton', ..._overrides });
}

async function createWithToken(): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Nom', { exact: false }), 'Poire');
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
}

describe('SheetDialog result view', () => {
  it('turns into a result view, in the same dialog, when the save returns a text', async () => {
    const sheet = tokenSheet();
    const { onClose } = renderDialog(sheet);
    await createWithToken();
    expect(((await screen.findByLabelText('Jeton')) as HTMLInputElement).value).toBe('tok_123');
    expect(screen.queryByRole('button', { name: 'Enregistrer' })).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Fermer' })).toHaveLength(1);
    expect(onClose).not.toHaveBeenCalled();
  });

});

describe('SheetDialog result closing', () => {
  it('closes on « Fermer » of the result', async () => {
    const sheet = tokenSheet();
    const { onClose } = renderDialog(sheet);
    await createWithToken();
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves no copy of the text in the page once the dialog is closed', async () => {
    function Host(): JSX.Element | null {
      const [open, setOpen] = useState<boolean>(true);
      return open ? <SheetDialog sheet={tokenSheet()} mode="add" row={null} onClose={(): void => setOpen(false)} /> : null;
    }
    render(<Host />);
    await createWithToken();
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Fermer' }));
    expect(screen.queryByDisplayValue('tok_123')).toBeNull();
    expect(document.body.textContent).not.toContain('tok_123');
  });

});

describe('SheetDialog result variants', () => {
  it('lets the screen draw the result itself', async () => {
    const sheet = tokenSheet({ renderCreated: (_result: string) => <p>Voici {_result}</p> });
    renderDialog(sheet);
    await createWithToken();
    expect(await screen.findByText('Voici tok_123')).toBeTruthy();
  });

  it('closes at once when the save returns something that is not a text', async () => {
    const sheet = fruitSheet({ onSave: vi.fn().mockResolvedValue({ id: 1 }) });
    const { onClose } = renderDialog(sheet);
    await createWithToken();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
