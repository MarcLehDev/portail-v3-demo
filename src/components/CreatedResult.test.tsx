import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreatedResult } from './CreatedResult';

function renderResult(): { onClose: () => void; writeText: ReturnType<typeof vi.fn> } {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  const onClose = vi.fn();
  render(<CreatedResult label="Jeton" value="tok_123" onClose={onClose} />);
  return { onClose, writeText };
}

describe('CreatedResult', () => {
  it('shows the value in a read-only field named by its label, with the warning that it is shown once', () => {
    renderResult();
    const field = screen.getByLabelText('Jeton') as HTMLInputElement;
    expect(field.value).toBe('tok_123');
    expect(field.readOnly).toBe(true);
    expect(screen.getByText(/Affiché une seule fois/)).toBeTruthy();
  });

  it('copies the value on « Copier » and says so', async () => {
    const user = userEvent.setup();
    const { writeText } = renderResult();
    await user.click(screen.getByRole('button', { name: 'Copier' }));
    expect(writeText).toHaveBeenCalledWith('tok_123');
    expect((await screen.findByRole('status')).textContent).toBe('Copié.');
  });

  it('says so when the copy is refused, so the user selects the value by hand', async () => {
    const user = userEvent.setup();
    const { writeText } = renderResult();
    writeText.mockRejectedValue(new Error('refusé'));
    await user.click(screen.getByRole('button', { name: 'Copier' }));
    expect((await screen.findByRole('status')).textContent).toContain('Sélectionnez');
  });

  it('closes on « Fermer »', async () => {
    const { onClose } = renderResult();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
