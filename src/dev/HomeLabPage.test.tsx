import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomeLabPage } from './HomeLabPage';

const TITLES: string[] = ['Solde IA', 'Sondages en cours', 'E-Mails', 'Mon calendrier', 'Activité', 'Widget en panne'];

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => undefined));
afterEach(() => localStorage.clear());

describe('HomeLabPage', () => {
  it('draws one tile per demonstration widget, with its own content', () => {
    render(<HomeLabPage />);
    const titles: string[] = screen.getAllByRole('heading', { level: 2 }).map((_h: HTMLElement) => _h.textContent ?? '');
    expect(titles).toEqual(TITLES);
    expect(screen.getByText(/^1,80 \$/)).toBeTruthy();
  });

  it('confines the failing widget to its tile: the others keep their content', () => {
    render(<HomeLabPage />);
    expect(screen.getAllByText('Ce widget est indisponible.')).toHaveLength(1);
    expect(screen.getByText(/^1,80 \$/)).toBeTruthy();
  });

  it('opens the editing mode from the button of the title row', async () => {
    render(<HomeLabPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    expect(screen.getByRole('region', { name: 'Personnalisation de l\'accueil' })).toBeTruthy();
  });
});
