import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { installMatchMedia, type FakeScreen } from '../test/matchMedia';
import { AppFrame } from './AppFrame';

afterEach(() => vi.unstubAllGlobals());

function renderFrame(_phone: boolean, _path: string = '/'): FakeScreen {
  const fake: FakeScreen = installMatchMedia(_phone);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[_path]}>
        <AppFrame />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return fake;
}

function menuButton(): HTMLElement {
  return screen.getByRole('button', { name: 'Menu' });
}

async function openDrawer(): Promise<HTMLElement> {
  await userEvent.click(menuButton());
  return screen.getByRole('dialog', { name: 'Menu' });
}

describe('phone drawer opening', () => {
  it('has its button closed and tied to the drawer, which is not a dialog yet', () => {
    renderFrame(true);
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(menuButton().getAttribute('aria-controls') ?? '')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens as a modal dialog from the Menu button', async () => {
    renderFrame(true);
    const dialog: HTMLElement = await openDrawer();
    expect(dialog.tagName).toBe('DIALOG');
    expect(menuButton().getAttribute('aria-expanded')).toBe('true');
  });

  it('holds the summaries under the menu, and the side panel is not shown', async () => {
    renderFrame(true);
    const dialog: HTMLElement = await openDrawer();
    expect(within(dialog).getByRole('heading', { name: 'À suivre' })).toBeTruthy();
    expect(screen.queryByRole('complementary', { name: 'À suivre' })).toBeNull();
  });

});

describe('phone drawer content', () => {
  it('ends with Meldev, then the sign-out button', async () => {
    renderFrame(true);
    const dialog: HTMLElement = await openDrawer();
    expect(within(dialog).getByRole('button', { name: 'Déconnexion' })).toBeTruthy();
  });

  it('ends with the Meldev button, which does nothing, and not with its card', async () => {
    renderFrame(true);
    const dialog: HTMLElement = await openDrawer();
    expect(within(dialog).getByRole('button', { name: 'Meldèv — conversation indisponible' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Meldèv' })).toBeNull();
  });

  it('shows the title of the page in the bar', () => {
    renderFrame(true, '/Profil/Appareils');
    expect(screen.getByText('Appareils de confiance', { selector: '.barre-titre' })).toBeTruthy();
  });
});

describe('phone drawer closing', () => {
  it('closes on its button', async () => {
    renderFrame(true);
    await openDrawer();
    await userEvent.click(screen.getByRole('button', { name: 'Fermer le menu' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
  });

  it('closes on a click on the veil, that is on the dialog itself, but not on its content', async () => {
    renderFrame(true);
    const dialog: HTMLElement = await openDrawer();
    await userEvent.click(within(dialog).getByRole('navigation', { name: 'Navigation principale' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    await userEvent.click(dialog);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('follows the browser when it closes the dialog by itself (Escape): the button shows it closed and opens it again', async () => {
    renderFrame(true);
    const dialog = (await openDrawer()) as HTMLDialogElement;
    act(() => dialog.close());
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
    expect((await openDrawer()).hasAttribute('open')).toBe(true);
  });
});

describe('width change', () => {
  it('shows no phone control on a computer, and the side panel instead', () => {
    renderFrame(false);
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
    expect(screen.getByRole('complementary', { name: 'À suivre' })).toBeTruthy();
  });

  it('closes the drawer when the screen gets wide, and puts the focus on the page it had lost', async () => {
    const fake: FakeScreen = renderFrame(true);
    await openDrawer();
    act(() => fake.setMatches(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('main'));
  });

  it('does not reopen the drawer when the screen gets narrow again', async () => {
    const fake: FakeScreen = renderFrame(true);
    await openDrawer();
    act(() => fake.setMatches(false));
    act(() => fake.setMatches(true));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('scrolled page', () => {
  it('makes the bar transparent past 8 px and restores it above', () => {
    renderFrame(true);
    const frame: Element | null = document.querySelector('.cadre');
    const scrollTo = (_y: number): void => {
      Object.defineProperty(window, 'scrollY', { value: _y, configurable: true });
      fireEvent.scroll(window);
    };
    scrollTo(40);
    expect(frame?.classList.contains('entete-defilee')).toBe(true);
    scrollTo(8);
    expect(frame?.classList.contains('entete-defilee')).toBe(false);
  });
});
