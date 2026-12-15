import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { Meldev, MeldevButton, MeldevRail } from './Meldev';

afterEach(() => vi.restoreAllMocks());

describe('Meldev card', () => {
  it('names itself, says the conversation is unavailable and offers a composer that cannot be used', () => {
    render(<Meldev />);
    expect(screen.getByRole('region', { name: 'Meldèv' })).toBeTruthy();
    const composer: HTMLElement = screen.getByLabelText('Votre message');
    expect(composer.hasAttribute('readonly')).toBe(true);
    expect(composer.getAttribute('aria-disabled')).toBe('true');
    expect(composer.getAttribute('aria-describedby')).toBe('meldev-indisponible');
    expect(document.getElementById('meldev-indisponible')?.textContent).toContain('indisponible');
  });

  it('has no form, no field to send, no name and no script hook, and its mascot is decorative', () => {
    const { container } = render(<Meldev />);
    expect(container.querySelector('form, [type="submit"], [name], [data-meldev], [style]')).toBeNull();
    expect(container.querySelector('.meldev-sprite')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('sends nothing when the user types or clicks', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<Meldev />);
    await userEvent.type(screen.getByLabelText('Votre message'), 'Bonjour');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
  });
});

describe('Meldev button of the phone', () => {
  it('is a button with no action, announced as unavailable', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<MeldevButton />);
    const button: HTMLElement = screen.getByRole('button', { name: 'Meldèv — conversation indisponible' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(button);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('Meldev rail', () => {
  it('shows the name and the state under the reduced panel', () => {
    render(<MeldevRail />);
    expect(screen.getByText('Meldèv')).toBeTruthy();
    expect(screen.getByText('Indisponible')).toBeTruthy();
  });
});
