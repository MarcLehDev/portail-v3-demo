import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { server } from '../test/server';
import { RequireSession } from './RequireSession';

const OPEN = { trustedDevice: false, expiresAt: '2026-12-14T08:00:00Z' };

function renderProtected(): void {
  const router = createMemoryRouter(
    [
      { path: '/Login', element: <p>Écran de connexion</p> },
      { element: <RequireSession />, children: [{ path: '*', element: <p>Page protégée</p> }] },
    ],
    { initialEntries: ['/mails'] },
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('RequireSession', () => {
  it('shows the page once a session is read', async () => {
    server.use(http.get('/api/v1/session', () => HttpResponse.json(OPEN)));
    renderProtected();
    expect(await screen.findByText('Page protégée')).toBeTruthy();
  });

  it('shows nothing of the page when the session is refused', async () => {
    server.use(http.get('/api/v1/session', () => HttpResponse.json({ title: 'Non.', status: 401 }, { status: 401 })));
    renderProtected();
    await new Promise((_resolve) => setTimeout(_resolve, 50));
    expect(screen.queryByText('Page protégée')).toBeNull();
  });

  it('shows no sign-out button of its own: the frame holds it', async () => {
    server.use(http.get('/api/v1/session', () => HttpResponse.json(OPEN)));
    renderProtected();
    await screen.findByText('Page protégée');
    expect(screen.queryByRole('button', { name: 'Déconnexion' })).toBeNull();
  });
});
