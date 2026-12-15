import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http } from 'msw';
import { server } from '../test/server';
import { homeWidgetsEmpty, homeWidgetsListed, homeWidgetsUnavailable, SAMPLE_WIDGETS } from '../api/mocks';
import { HomePage } from './HomePage';

function renderPage(): void {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <HomePage />
    </QueryClientProvider>,
  );
}

afterEach(() => localStorage.clear());

describe('HomePage', () => {
  it('shows the title at once and the tiles of the widgets the server lists', async () => {
    server.use(homeWidgetsListed);
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeTruthy();
    expect(await screen.findByRole('heading', { level: 2, name: SAMPLE_WIDGETS[0]?.title })).toBeTruthy();
  });

  it('shows the date of the day and the customise button on the title row', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') });
    server.use(homeWidgetsListed);
    renderPage();
    const button: HTMLElement = await screen.findByRole('button', { name: 'Personnaliser l’accueil' });
    vi.useRealTimers();
    const row: HTMLElement | null = screen.getByRole('heading', { level: 1 }).closest('.entete-page');
    expect(row?.textContent).toContain('Mardi 15 Décembre 2026');
    expect(row?.contains(button)).toBe(true);
  });

  it('says nothing is to show when no module registers a widget', async () => {
    server.use(homeWidgetsEmpty);
    renderPage();
    expect(await screen.findByText('Aucun widget disponible pour le moment.')).toBeTruthy();
  });

});

describe('HomePage while loading or refused', () => {
  it('says it is loading while the server has not answered', () => {
    server.use(http.get('/api/v1/home/widgets', () => new Promise<never>(() => undefined)));
    renderPage();
    expect(screen.getByRole('status').textContent).toBe('Chargement du tableau de bord…');
  });

  it('offers « Réessayer » when the server refuses, and shows the tiles once it answers', async () => {
    server.use(homeWidgetsUnavailable);
    renderPage();
    expect(await screen.findByText('Le tableau de bord est indisponible. Réessayez dans un instant.')).toBeTruthy();
    server.use(homeWidgetsListed);
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('heading', { level: 2, name: SAMPLE_WIDGETS[0]?.title })).toBeTruthy();
  });
});
