import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router';
import { Menu } from './Menu';

function GoTo({ to }: { to: string }): React.JSX.Element {
  const navigate = useNavigate();
  return <button type="button" onClick={() => void navigate(to)}>Aller à {to}</button>;
}

function renderMenu(_path: string): void {
  render(
    <MemoryRouter initialEntries={[_path]}>
      <Menu />
      <GoTo to="/Mails" />
    </MemoryRouter>,
  );
}

function group(_name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${_name}`) });
}

describe('Menu', () => {
  it('draws an icon before each entry of the first level', () => {
    renderMenu('/');
    const entries: HTMLElement[] = [screen.getByRole('link', { name: 'Accueil' }), group('E-mails'), screen.getByRole('link', { name: 'Charte' })];
    expect(entries.map((_entry) => _entry.querySelector('.icone') !== null)).toEqual([true, true, true]);
  });

  it('is the main navigation landmark', () => {
    renderMenu('/');
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy();
  });

  it('marks the page shown as the current one, and only it', () => {
    renderMenu('/Profil/Appareils');
    expect(screen.getByRole('link', { name: 'Appareils de confiance' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Accueil' }).getAttribute('aria-current')).toBeNull();
  });
});

describe('Menu groups', () => {
  it('opens only the group of the page shown', () => {
    renderMenu('/Projets/Clients');
    expect(group('Activité').getAttribute('aria-expanded')).toBe('true');
    expect(group('Paramétrages').getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Comptes e-mail' })).toBeNull();
  });

  it('opens no group on a page outside of them', () => {
    renderMenu('/');
    for (const name of ['E-mails', 'Activité', 'Paramétrages']) expect(group(name).getAttribute('aria-expanded')).toBe('false');
  });

  it('unfolds and folds a group on demand', async () => {
    renderMenu('/');
    await userEvent.click(group('Paramétrages'));
    expect(screen.getByRole('link', { name: 'Comptes e-mail' })).toBeTruthy();
    await userEvent.click(group('Paramétrages'));
    expect(screen.queryByRole('link', { name: 'Comptes e-mail' })).toBeNull();
  });

  it('ties each group button to the list it controls', () => {
    renderMenu('/Profil/Appareils');
    const id: string | null = group('Paramétrages').getAttribute('aria-controls');
    expect(document.getElementById(id ?? '')?.contains(screen.getByRole('link', { name: 'Notifications' }))).toBe(true);
  });
});

describe('Menu choices', () => {
  it('forgets a voluntary fold or unfold when the page changes', async () => {
    renderMenu('/Projets/Clients');
    await userEvent.click(group('Activité'));
    await userEvent.click(group('Paramétrages'));
    await userEvent.click(screen.getByRole('button', { name: 'Aller à /Mails' }));
    expect(group('E-mails').getAttribute('aria-expanded')).toBe('true');
    expect(group('Activité').getAttribute('aria-expanded')).toBe('false');
    expect(group('Paramétrages').getAttribute('aria-expanded')).toBe('false');
  });

  it('writes nothing to the browser storage', async () => {
    renderMenu('/');
    await userEvent.click(group('Activité'));
    expect(window.localStorage.length).toBe(0);
  });
});
