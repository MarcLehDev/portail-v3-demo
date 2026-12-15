import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { NAVIGATION, type NavGroup } from '../layout/navigation';
import { SettingsPage } from './SettingsPage';

function renderPage(): void {
  render(<MemoryRouter><SettingsPage /></MemoryRouter>);
}

const SETTINGS_GROUP: NavGroup = NAVIGATION.find((item): item is NavGroup => item.id === 'profil') as NavGroup;

describe('SettingsPage', () => {
  it('is titled « Paramétrages »', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Paramétrages' })).toBeTruthy();
  });

  it('leads to every setting of the menu, at the same address', () => {
    renderPage();
    const links: string[] = screen.getAllByRole('link').map((a: HTMLElement) => `${a.textContent}|${a.getAttribute('href')}`);
    expect(links).toEqual(SETTINGS_GROUP.children.map((c) => `${c.label}|${c.to}`));
  });

  it('lists the settings in a table, the link and its sentence on the same row', () => {
    renderPage();
    const row: HTMLElement = screen.getByRole('row', { name: /Connexions IA/ });
    expect(within(row).getByRole('link', { name: 'Connexions IA' })).toBeTruthy();
    expect(within(row).getByText(/Clés OpenRouter chiffrées/)).toBeTruthy();
  });

  it('says what each of the first settings is for', () => {
    renderPage();
    expect(screen.getByText(/Ajouter ou retirer les comptes affichés/)).toBeTruthy();
    expect(screen.getByText(/Clés OpenRouter chiffrées/)).toBeTruthy();
  });
});
