import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fruitSheet, renderDialog } from '../../test/sheetKit';
import type { SheetRenderContext } from './sheetTypes';
import type { Fruit } from '../../test/sheetKit';

function ownForm(_context: SheetRenderContext<Fruit>): React.JSX.Element {
  return <input aria-label="Mon champ" value={_context.values.nom ?? ''} onChange={(_e): void => _context.onChange('nom', _e.target.value)} />;
}

describe('SheetDialog with the form of the screen', () => {
  it('shows the form of the screen in place of the declared fields, in the same dialog', () => {
    renderDialog(fruitSheet({ renderSheet: ownForm }));
    expect(screen.getByRole('dialog', { name: 'Ajouter un fruit' })).toBeTruthy();
    expect(screen.getByLabelText('Mon champ')).toBeTruthy();
    expect(screen.queryByLabelText('Type')).toBeNull();
  });

  it('saves the values that the form of the screen reports', async () => {
    const sheet = fruitSheet({ renderSheet: ownForm });
    renderDialog(sheet);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Mon champ'), 'Kiwi');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(sheet.onSave).toHaveBeenCalledWith({ nom: 'Kiwi', type: 'a' }, null);
  });
});
