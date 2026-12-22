import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeleteConfirmation } from './DeleteConfirmation';

function renderConfirmation(_pending: boolean = false): { onConfirm: () => void; onCancel: () => void } {
  const handlers = { onConfirm: vi.fn(), onCancel: vi.fn() };
  render(<DeleteConfirmation message="Couper cet appareil vous déconnecte." pending={_pending} {...handlers} />);
  return handlers;
}

describe('DeleteConfirmation', () => {
  it('shows the consequence given by the screen, in a group named Confirmation', () => {
    renderConfirmation();
    expect(screen.getByRole('group', { name: 'Confirmation' }).textContent).toContain('Couper cet appareil vous déconnecte.');
  });

  it('confirms only on « Confirmer »', async () => {
    const handlers = renderConfirmation();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(handlers.onConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.onCancel).not.toHaveBeenCalled();
  });

  it('cancels on « Annuler » without confirming', async () => {
    const handlers = renderConfirmation();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Annuler' }));
    expect(handlers.onCancel).toHaveBeenCalledTimes(1);
    expect(handlers.onConfirm).not.toHaveBeenCalled();
  });

  it('disables both buttons while the action runs', () => {
    renderConfirmation(true);
    expect((screen.getByRole('button', { name: 'Confirmer' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Annuler' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
