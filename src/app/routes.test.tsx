import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { act } from 'react';
import { createMemoryRouter, RouterProvider, type DataRouter } from 'react-router';
import { SAMPLE_DEVICES } from '../api/mocks';
import { server } from '../test/server';
import { notify } from '../notifications/notify';
import { routes } from './routes';

/** The test screen is loaded on demand (its libraries are big): the first load can take longer than the default wait. */
const LAZY_LOAD = { timeout: 5000 };
const OPEN = { trustedDevice: false, expiresAt: '2026-12-14T08:00:00Z' };

function renderAt(_path: string): DataRouter {
  server.use(
    http.get('/api/v1/session', () => HttpResponse.json(OPEN)),
    http.get('/api/v1/devices', () => HttpResponse.json(SAMPLE_DEVICES)),
  );
  const router: DataRouter = createMemoryRouter(routes, { initialEntries: [_path] });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

describe('route tree', () => {
  it('opens the home screen inside the frame', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Tableau de bord' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy();
  });

  it('keeps the same menu element when the page changes', async () => {
    const router: DataRouter = renderAt('/');
    const menu: HTMLElement = await screen.findByRole('navigation', { name: 'Navigation principale' });
    await act(() => router.navigate('/Profil/Appareils'));
    expect(await screen.findByRole('heading', { name: 'Appareils de confiance' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBe(menu);
  });

  it('answers an unknown address with the not-found page, still inside the frame', async () => {
    renderAt('/Adresse/Inconnue');
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy();
  });

  it('opens the sign-in screen without the frame', async () => {
    renderAt('/Login');
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Navigation principale' })).toBeNull();
  });
});

describe('notifications in the frame', () => {
  it('shows a notification of the frame and keeps it while the page changes', async () => {
    const router: DataRouter = renderAt('/');
    await screen.findByRole('heading', { name: 'Tableau de bord' });
    act(() => notify({ level: 'error', title: 'Échec de l’envoi' }));
    await act(() => router.navigate('/Profil/Appareils'));
    expect(await screen.findByText('Échec de l’envoi')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Fermer la notification' })).toBeTruthy();
  });

  it('has no notification place on the sign-in screen, which is outside the frame', async () => {
    renderAt('/Login');
    await screen.findByRole('heading', { name: 'Connexion' });
    expect(document.querySelector('[data-sonner-toaster]')).toBeNull();
  });
});

describe('notifications test screen', () => {
  it('opens in development inside the frame', async () => {
    renderAt('/Dev/Notifications');
    expect(await screen.findByRole('heading', { name: 'Essai des notifications' }, LAZY_LOAD)).toBeTruthy();
  });

  it('shows the notification of a case when its button is pressed', async () => {
    renderAt('/Dev/Notifications');
    await userEvent.click(await screen.findByRole('button', { name: 'Erreur (reste)' }, LAZY_LOAD));
    expect(await screen.findByText('Envoi impossible')).toBeTruthy();
  });
});

describe('management test screen', () => {
  it('opens in development inside the frame, on its first variant', async () => {
    renderAt('/Dev/Gestion');
    expect(await screen.findByRole('heading', { level: 1, name: 'Appareils de confiance' }, LAZY_LOAD)).toBeTruthy();
    expect(screen.getByRole('combobox', { name: 'Variante' })).toBeTruthy();
  });
});

describe('question dialog test screen', () => {
  it('opens in development inside the frame', async () => {
    renderAt('/Dev/Question');
    expect(await screen.findByRole('heading', { level: 1, name: 'Essai de la fenêtre de question' }, LAZY_LOAD)).toBeTruthy();
  });
});

describe('sign-out in the frame', () => {
  it('sits at the bottom of the menu, signs out and opens the sign-in screen', async () => {
    server.use(
      http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
      http.delete('/api/v1/session', () => new HttpResponse(null, { status: 204 })),
    );
    renderAt('/');
    const menu: HTMLElement = await screen.findByRole('complementary', { name: 'Menu' });
    await userEvent.click(within(menu).getByRole('button', { name: 'Déconnexion' }));
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeTruthy();
  });
});

describe('charter, settings and privacy routes', () => {
  it('opens the charter inside the frame at /Charte and at the address of the menu', async () => {
    renderAt('/Charte');
    expect(await screen.findByRole('heading', { name: 'Charte graphique' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy();
  });

  it('opens the settings index inside the frame', async () => {
    renderAt('/Profil');
    expect(await screen.findByRole('heading', { name: 'Paramétrages' })).toBeTruthy();
    expect(screen.getAllByRole('navigation', { name: 'Navigation principale' })).toHaveLength(1);
  });

  it('opens the privacy notice without the frame and without a session', async () => {
    server.use(http.get('/api/v1/session', () => new HttpResponse(null, { status: 401 })));
    const router: DataRouter = createMemoryRouter(routes, { initialEntries: ['/Privacy'] });
    render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>);
    expect(await screen.findByRole('heading', { name: 'Confidentialité' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Navigation principale' })).toBeNull();
  });
});

describe('charter address of the menu', () => {
  it('opens the charter at /Information/Charte, the address the menu leads to', async () => {
    renderAt('/Information/Charte');
    expect(await screen.findByRole('heading', { name: 'Charte graphique' })).toBeTruthy();
  });
});
