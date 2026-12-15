import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { installMatchMedia } from '../test/matchMedia';
import { announcement, renderGrid, tileTitles } from './homeTestKit';

const KEY_COMPUTER: string = 'portail.accueil.disposition.ordinateur';
const KEY_PHONE: string = 'portail.accueil.disposition.mobile';

const press = (_name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name: _name }));
const stored = (_key: string): { ordre: string[]; colonnes: Record<string, number>; masquees: string[] } =>
  JSON.parse(localStorage.getItem(_key) ?? 'null');

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('HomeGrid, editing mode', () => {
  it('opens with a bar on each visible tile and closes with « Terminer »', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    expect(screen.getByRole('group', { name: 'Disposition de Alpha' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Disposition de Charlie' })).toBeNull();
    await press('Terminer');
    expect(screen.queryByRole('group', { name: 'Disposition de Alpha' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Personnaliser l’accueil' })).toBeTruthy();
  });

  it('announces the opening to screen readers', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    expect(announcement()).toContain('Personnalisation de l’accueil');
  });
});

describe('HomeGrid, moving', () => {
  it('moves a tile, announces its position and stores the order in the format of the current portal', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Avancer Alpha');
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
    expect(announcement()).toBe('Alpha : position 2 sur 2.');
    expect(stored(KEY_COMPUTER).ordre).toEqual(['bravo', 'alpha', 'charlie']);
  });

  it('disables « Reculer » on the first tile and « Avancer » on the last', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    expect((screen.getByRole('button', { name: 'Reculer Alpha' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Avancer Bravo' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('moves with Alt and the arrows on the handle', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    const handle: HTMLElement = screen.getByRole('button', { name: 'Déplacer Alpha : glisser, ou Alt et flèches' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
    fireEvent.keyDown(handle, { key: 'ArrowRight', altKey: true });
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
    fireEvent.keyDown(handle, { key: 'ArrowLeft', altKey: true });
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });
});

describe('HomeGrid, hiding', () => {
  it('hides a tile, offers « Afficher » in the banner, and puts the tile back in its place', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Masquer Alpha');
    expect(tileTitles()).toEqual(['Bravo']);
    expect(announcement()).toContain('Alpha est masqué');
    await press('Afficher Alpha');
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });

  it('offers the widgets hidden by default in the banner, and shows one on request', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Afficher Charlie');
    expect(tileTitles()).toEqual(['Alpha', 'Bravo', 'Charlie']);
    expect(stored(KEY_COMPUTER).masquees).toEqual([]);
  });
});

describe('HomeGrid, width', () => {
  it('resizes a tile when the slider is released, bounded by the widget minimum', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    const slider: HTMLInputElement = screen.getAllByRole('slider', { name: 'Largeur' })[0] as HTMLInputElement;
    expect(slider.min).toBe('3');
    fireEvent.change(slider, { target: { value: '4' } });
    expect(document.querySelector('[data-widget="alpha"]')?.classList.contains('tile-6')).toBe(true);
    fireEvent.keyUp(slider);
    expect(document.querySelector('[data-widget="alpha"]')?.classList.contains('tile-4')).toBe(true);
    expect(stored(KEY_COMPUTER).colonnes['alpha']).toBe(4);
    expect(announcement()).toBe('Alpha : 4 colonnes sur 6.');
  });

  it('resizes on pointer release and on blur as well, and does nothing when the width did not change', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    const slider: HTMLInputElement = screen.getAllByRole('slider', { name: 'Largeur' })[0] as HTMLInputElement;
    fireEvent.pointerUp(slider);
    expect(localStorage.getItem(KEY_COMPUTER)).toBeNull();
    fireEvent.change(slider, { target: { value: '5' } });
    fireEvent.pointerUp(slider);
    expect(stored(KEY_COMPUTER).colonnes['alpha']).toBe(5);
    fireEvent.change(slider, { target: { value: '3' } });
    fireEvent.blur(slider);
    expect(stored(KEY_COMPUTER).colonnes['alpha']).toBe(3);
  });

});

describe('HomeGrid, width on the phone', () => {
  it('has no slider on the phone layout: one column, full width', async () => {
    installMatchMedia(true);
    renderGrid();
    await press('Personnaliser l’accueil');
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getAllByText('pleine (une colonne)').length).toBe(2);
  });
});

describe('HomeGrid, display classes and reset', () => {
  it('edits the phone layout from a computer without touching the computer layout, in a one-column preview', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Mobile');
    await press('Avancer Alpha');
    expect(stored(KEY_PHONE).ordre).toEqual(['bravo', 'alpha', 'charlie']);
    expect(localStorage.getItem(KEY_COMPUTER)).toBeNull();
    expect(document.querySelector('.home-grid')?.classList.contains('home-grid-phone-preview')).toBe(true);
  });

  it('resets the layout of the class being edited and only that one', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    await press('Avancer Alpha');
    await press('Rétablir la disposition d’origine');
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
    expect(localStorage.getItem(KEY_COMPUTER)).toBeNull();
  });
});

describe('HomeGrid, keyboard', () => {
  it('moves with Alt and the Down or Up arrow too', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    const handle: HTMLElement = screen.getByRole('button', { name: 'Déplacer Alpha : glisser, ou Alt et flèches' });
    fireEvent.keyDown(handle, { key: 'ArrowDown', altKey: true });
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
    fireEvent.keyDown(handle, { key: 'ArrowUp', altKey: true });
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });

  it('stores nothing when the slider comes back to the width the tile already has', async () => {
    renderGrid();
    await press('Personnaliser l’accueil');
    const slider: HTMLInputElement = screen.getAllByRole('slider', { name: 'Largeur' })[0] as HTMLInputElement;
    fireEvent.change(slider, { target: { value: '5' } });
    fireEvent.change(slider, { target: { value: '6' } });
    fireEvent.pointerUp(slider);
    expect(localStorage.getItem(KEY_COMPUTER)).toBeNull();
  });
});
