import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach } from 'vitest';
import { announcement, renderGrid } from './homeTestKit';

const press = (_name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name: _name }));
const focusedLabel = (): string | null => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? null;

afterEach(() => localStorage.clear());

describe('HomeGrid, focus after an action', () => {
  it('goes to the « Afficher » button of the banner after a tile is hidden', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Masquer Alpha');
    expect(focusedLabel()).toBe('Afficher Alpha');
  });

  it('goes to the handle of the tile after it is shown again', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Afficher Charlie');
    expect(focusedLabel()).toBe('Déplacer Charlie : glisser, ou Alt et flèches');
  });

});

describe('HomeGrid, focus after a move', () => {
  it('stays on the same button after a move', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Afficher Charlie');
    await press('Avancer Alpha');
    expect(focusedLabel()).toBe('Avancer Alpha');
  });

  it('stays on « Reculer » after moving back from the end of the list', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Afficher Charlie');
    await press('Reculer Charlie');
    expect(focusedLabel()).toBe('Reculer Charlie');
  });

  it('goes to the opposite arrow when the tile reaches the end and the button becomes disabled', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Avancer Alpha');
    expect(focusedLabel()).toBe('Reculer Alpha');
  });
});

describe('HomeGrid, announcements', () => {
  it('announces that a hidden tile is shown, and which layout is reset', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Afficher Charlie');
    expect(announcement()).toBe('Charlie est affiché.');
    await press('Rétablir la disposition d’origine');
    expect(announcement()).toBe('Disposition d’origine rétablie pour l’ordinateur.');
  });
});
