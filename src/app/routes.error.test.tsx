import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { server } from '../test/server';
import { routes } from './routes';

vi.mock('../pages/SettingsPage', () => ({
  SettingsPage: (): never => {
    throw new Error('technical detail that must not reach the screen');
  },
}));

describe('a page that fails to draw', () => {
  it('shows the error screen inside the frame, without the technical detail', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(http.get('/api/v1/session', () => HttpResponse.json({ trustedDevice: false, expiresAt: '2026-12-14T08:00:00Z' })));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/Profil'] })} />
      </QueryClientProvider>,
    );
    expect(await screen.findByRole('heading', { name: 'Une erreur est survenue' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy();
    expect(screen.queryByText(/technical detail/)).toBeNull();
  });
});
