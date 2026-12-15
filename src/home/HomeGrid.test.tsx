import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { installMatchMedia } from '../test/matchMedia';
import { renderGrid, tileTitles, WIDGETS } from './homeTestKit';
import type { WidgetComponent } from './widgetRegistry';

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('HomeGrid, display', () => {
  it('shows the visible widgets in the server order, a hidden-by-default one left out', () => {
    renderGrid();
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });

  it('gives each tile its default width as a class, on the six-column grid', () => {
    renderGrid();
    expect(document.querySelector('[data-widget="alpha"]')?.classList.contains('tile-6')).toBe(true);
    expect(document.querySelector('[data-widget="bravo"]')?.classList.contains('tile-4')).toBe(true);
  });

  it('mounts the component registered under the identifier of the widget', () => {
    renderGrid();
    expect(screen.getByText('Contenu de alpha')).toBeTruthy();
  });

  it('says nothing is to show when no module registers a widget', () => {
    renderGrid([]);
    expect(screen.getByText('Aucun widget disponible pour le moment.')).toBeTruthy();
  });
});

describe('HomeGrid, tile frame', () => {
  it('says a widget is unavailable when the front has no component for it', () => {
    renderGrid(WIDGETS.map((w) => ({ ...w, hiddenByDefault: false })));
    const tile: HTMLElement = document.querySelector('[data-widget="charlie"]') as HTMLElement;
    expect(within(tile).getByText('Ce widget est indisponible.')).toBeTruthy();
  });

  it('confines a component that throws to its own tile, and says it is unavailable', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken: WidgetComponent = (): never => {
      throw new Error('boom');
    };
    renderGrid(WIDGETS, (id) => (id === 'alpha' ? broken : () => <p>Contenu sain</p>));
    const tile: HTMLElement = document.querySelector('[data-widget="alpha"]') as HTMLElement;
    expect(within(tile).getByText('Ce widget est indisponible.')).toBeTruthy();
    expect(screen.getByText('Contenu sain')).toBeTruthy();
    expect(logged.mock.calls.some((call) => String(call[0]).includes('alpha'))).toBe(true);
  });

  it('reduces and expands the content of a tile', async () => {
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Réduire Alpha' }));
    expect(screen.getByText('Contenu de alpha').closest('[hidden]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Développer Alpha' }).getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(screen.getByRole('button', { name: 'Développer Alpha' }));
    expect(screen.getByText('Contenu de alpha').closest('[hidden]')).toBeNull();
  });
});

describe('HomeGrid, display class', () => {
  it('shows the layout of the phone below 900 px and the layout of the computer above', () => {
    localStorage.setItem('portail.accueil.disposition.mobile', '{"ordre":["bravo","alpha","charlie"],"colonnes":{},"masquees":["charlie"]}');
    const screenStub = installMatchMedia(true);
    renderGrid();
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
    act(() => screenStub.setMatches(false));
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });
});
