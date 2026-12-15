import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http } from 'msw';
import { server } from '../test/server';
import { charteRead, charteUnavailable } from '../api/mocks';
import { ChartePage } from './ChartePage';

function renderPage(): void {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ChartePage />
    </QueryClientProvider>,
  );
}

describe('ChartePage, reading', () => {
  it('says it is loading while the server has not answered', () => {
    server.use(http.get('/api/v1/charte', () => new Promise<never>(() => undefined)));
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Charte graphique' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Chargement de la charte…');
  });

  it('shows the version and says the page is read-only', async () => {
    server.use(charteRead);
    renderPage();
    expect((await screen.findByText('0.14.0')).tagName).toBe('STRONG');
    expect(screen.getByText(/lecture seule/)).toBeTruthy();
  });
});

describe('ChartePage, content', () => {
  it('lists each colour token with its value', async () => {
    server.use(charteRead);
    renderPage();
    const colours = within(await screen.findByRole('region', { name: 'Couleurs et tokens' }));
    expect(colours.getAllByRole('listitem').map((li: HTMLElement) => li.textContent)).toEqual(['--accent#6D28D9', '--ink#111827']);
  });

  it('shows each icon, drawn by its SVG, with its name', async () => {
    server.use(charteRead);
    renderPage();
    const icons = within(await screen.findByRole('region', { name: 'Icônes' }));
    expect(icons.getAllByRole('listitem').map((li: HTMLElement) => li.textContent)).toEqual(['home', 'x']);
    expect(icons.getAllByRole('listitem')[0]?.querySelector('svg path')).not.toBeNull();
  });

  it('paints each swatch with the token value and hides the icons from assistive technology', async () => {
    server.use(charteRead);
    renderPage();
    const colours = within(await screen.findByRole('region', { name: 'Couleurs et tokens' }));
    expect(colours.getAllByRole('listitem')[0]?.querySelector('rect')?.getAttribute('fill')).toBe('#6D28D9');
    const icons = within(screen.getByRole('region', { name: 'Icônes' }));
    expect(icons.getAllByRole('listitem')[0]?.querySelector('span')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows the rules the server rendered', async () => {
    server.use(charteRead);
    renderPage();
    const rules = within(await screen.findByRole('region', { name: 'Règles de la charte' }));
    expect(rules.getByText('Une seule couleur de marque.')).toBeTruthy();
  });
});

describe('ChartePage, refusal', () => {
  it('offers « Réessayer » when the server refuses, and shows the charter once it answers', async () => {
    server.use(charteUnavailable);
    renderPage();
    expect((await screen.findByRole('alert')).textContent).toContain('La charte graphique est indisponible.');
    server.use(charteRead);
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('0.14.0')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
