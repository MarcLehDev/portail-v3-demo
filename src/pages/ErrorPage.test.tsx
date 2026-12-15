import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ErrorPage } from './ErrorPage';

function renderPage(): void {
  render(<MemoryRouter><ErrorPage /></MemoryRouter>);
}

describe('ErrorPage', () => {
  it('says an error happened, in the words of the current error screen', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Une erreur est survenue' })).toBeTruthy();
    expect(screen.getByText(/Votre demande n’a pas pu aboutir/)).toBeTruthy();
  });

  it('leads back to the home screen', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'accueil' }).getAttribute('href')).toBe('/');
  });
});
