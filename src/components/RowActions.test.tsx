import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RowActions, type RowActionsProps } from './RowActions';

interface Item {
  id: string;
  name: string;
}

const ITEM: Item = { id: 'a', name: 'Pomme' };

function renderActions(_overrides: Partial<RowActionsProps<Item>>): HTMLElement {
  const props: RowActionsProps<Item> = {
    row: ITEM, rowKey: (_r: Item) => _r.id, rowLabel: (_r: Item) => _r.name,
    capabilities: {}, askingKey: null, pending: false, onAsk: vi.fn(), ..._overrides,
  };
  return render(<RowActions {...props} />).container;
}

function button(_name: RegExp | string): HTMLElement {
  return screen.getByRole('button', { name: _name });
}

describe('RowActions capabilities', () => {
  it('draws nothing for a capability that is not enabled', () => {
    expect(renderActions({}).textContent).toBe('');
  });

  it('calls edit and duplicate with the row, each named after it', async () => {
    const capabilities = { edit: vi.fn(), duplicate: vi.fn() };
    renderActions({ capabilities });
    const user = userEvent.setup();
    await user.click(button('Modifier Pomme'));
    await user.click(button('Dupliquer Pomme'));
    expect(capabilities.edit).toHaveBeenCalledWith(ITEM);
    expect(capabilities.duplicate).toHaveBeenCalledWith(ITEM);
  });

  it('labels the delete action « Supprimer » unless the screen declares another word', () => {
    renderActions({ capabilities: { delete: { consequence: 'x', onDelete: vi.fn() } } });
    expect(button('Supprimer Pomme').textContent).toBe('Supprimer');
  });

  it('uses the label and the accessible name the screen declares', () => {
    const del = { label: 'Couper', ariaLabel: (_r: Item) => `Retirer ${_r.name} de la liste`, consequence: 'x', onDelete: vi.fn() };
    renderActions({ capabilities: { delete: del } });
    expect(button('Retirer Pomme de la liste').textContent).toBe('Couper');
  });
});

describe('RowActions rules', () => {
  const DELETE = { consequence: 'x', onDelete: vi.fn() };

  it('keeps the other actions but not the delete on a protected row', () => {
    renderActions({ capabilities: { edit: vi.fn(), delete: DELETE }, rules: { protected: () => true } });
    expect(button('Modifier Pomme')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Supprimer/ })).toBeNull();
  });

  it('draws no action at all on a read-only row, extra ones included', () => {
    const extra = [{ id: 'test', label: 'Tester', onClick: vi.fn() }];
    const container = renderActions({ capabilities: { edit: vi.fn(), delete: DELETE }, rules: { readOnly: () => true, extraActions: () => extra } });
    expect(container.textContent).toBe('');
  });

  it('adds the extra actions of the row, each calling its own handler', async () => {
    const onClick = vi.fn();
    renderActions({ rules: { extraActions: () => [{ id: 'test', label: 'Tester', onClick }] } });
    await userEvent.setup().click(button('Tester Pomme'));
    expect(onClick).toHaveBeenCalledWith(ITEM);
  });
});

describe('RowActions deletion', () => {
  it('deletes at once when the row needs no confirmation', async () => {
    const onDelete = vi.fn();
    const onAsk = vi.fn();
    renderActions({ onAsk, capabilities: { delete: { consequence: 'x', onDelete } } });
    await userEvent.setup().click(button('Supprimer Pomme'));
    expect(onDelete).toHaveBeenCalledWith(ITEM);
    expect(onAsk).not.toHaveBeenCalled();
  });

  it('asks first when confirmWhen says so, and deletes nothing yet', async () => {
    const onDelete = vi.fn();
    const onAsk = vi.fn();
    renderActions({ onAsk, capabilities: { delete: { consequence: 'x', confirmWhen: () => true, onDelete } } });
    await userEvent.setup().click(button('Supprimer Pomme'));
    expect(onAsk).toHaveBeenCalledWith('a');
    expect(onDelete).not.toHaveBeenCalled();
  });

});

describe('RowActions confirmation', () => {
  it('replaces the buttons by the confirmation while this row is the one asked', async () => {
    const onDelete = vi.fn();
    const onAsk = vi.fn();
    renderActions({ onAsk, askingKey: 'a', capabilities: { edit: vi.fn(), delete: { consequence: 'Cela supprime Pomme.', onDelete } } });
    expect(screen.queryByRole('button', { name: /Modifier/ })).toBeNull();
    expect(screen.getByText('Cela supprime Pomme.')).toBeTruthy();
    await userEvent.setup().click(button('Confirmer'));
    expect(onDelete).toHaveBeenCalledWith(ITEM);
  });

  it('keeps the buttons while another row is the one asked', () => {
    renderActions({ askingKey: 'other', capabilities: { edit: vi.fn(), delete: { consequence: 'Cela supprime.', onDelete: vi.fn() } } });
    expect(button('Modifier Pomme')).toBeTruthy();
    expect(screen.queryByText('Cela supprime.')).toBeNull();
  });

  it('stops asking when the user cancels', async () => {
    const onAsk = vi.fn();
    renderActions({ onAsk, askingKey: 'a', capabilities: { delete: { consequence: 'x', onDelete: vi.fn() } } });
    await userEvent.setup().click(button('Annuler'));
    expect(onAsk).toHaveBeenCalledWith(null);
  });
});

describe('RowActions protected mark', () => {
  const DELETE = { consequence: 'x', onDelete: vi.fn() };

  it('says why the delete is missing on a protected row', () => {
    renderActions({ capabilities: { delete: DELETE }, rules: { protected: () => true } });
    expect(screen.getByText('Protégée')).toBeTruthy();
  });

  it('shows no mark on a row that can be deleted', () => {
    renderActions({ capabilities: { delete: DELETE } });
    expect(screen.queryByText('Protégée')).toBeNull();
  });
});
