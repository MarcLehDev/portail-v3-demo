import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { PrivacyPage } from './PrivacyPage';

function renderPage(): void {
  render(<MemoryRouter><PrivacyPage /></MemoryRouter>);
}

describe('PrivacyPage', () => {
  it('is titled « Confidentialité » and answers the three questions of a visitor', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Confidentialité' })).toBeTruthy();
    const titles: string[] = screen.getAllByRole('heading', { level: 2 }).map((h: HTMLElement) => h.textContent ?? '');
    expect(titles).toEqual(['Ce qui est conservé', 'Ce qui ne l’est pas', 'Vos droits']);
  });

  it('leads back to the portal', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'Retour au portail' }).getAttribute('href')).toBe('/');
  });
});
