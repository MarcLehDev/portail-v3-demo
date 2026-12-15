import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { deviceAlreadyGone, devicesEmpty, devicesListed, devicesUnavailable } from '../api/mocks';
import { DevicesPage } from './DevicesPage';

function renderPage(): QueryClient {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const router = createMemoryRouter(
    [
      { path: '/Profil/Appareils', element: <DevicesPage /> },
      { path: '/Login', element: <p>Écran de connexion</p> },
    ],
    { initialEntries: ['/Profil/Appareils'] },
  );
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return client;
}

function fakeCut(): string[] {
  const cut: string[] = [];
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.delete('/api/v1/devices/:id', ({ params }) => {
      cut.push(String(params.id));
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return cut;
}

describe('DevicesPage, list', () => {
  it('lists each device with its label and marks the current one', async () => {
    server.use(devicesListed);
    renderPage();
    expect(await screen.findByRole('cell', { name: 'Firefox sur Linux' })).toBeTruthy();
    const current = screen.getByRole('row', { name: /Chrome sur Windows/ });
    expect(within(current).getByText('Cet appareil')).toBeTruthy();
    expect(screen.getAllByText('Cet appareil')).toHaveLength(1);
  });

  it('says no device is trusted when the list is empty', async () => {
    server.use(devicesEmpty);
    renderPage();
    expect(await screen.findByText(/Aucun appareil de confiance/)).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('invites to try again when the list is unavailable, and reads it again on request', async () => {
    server.use(devicesUnavailable);
    renderPage();
    expect((await screen.findByRole('alert')).textContent).toContain('La liste des appareils est indisponible. Réessayez dans un instant.');
    server.use(devicesListed);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('cell', { name: 'Firefox sur Linux' })).toBeTruthy();
  });
});

describe('DevicesPage, cut', () => {
  it('cuts another device at one click and reads the list again', async () => {
    server.use(devicesListed);
    const cut = fakeCut();
    renderPage();
    await userEvent.setup().click(await screen.findByRole('button', { name: /Couper Firefox sur Linux/ }));
    await screen.findByRole('cell', { name: 'Firefox sur Linux' });
    expect(cut).toEqual(['d1']);
  });

  it('asks before cutting the current device and cuts nothing when the user cancels', async () => {
    server.use(devicesListed);
    const cut = fakeCut();
    renderPage();
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Couper Chrome sur Windows/ }));
    expect(screen.getByText(/vous déconnecte/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(cut).toEqual([]);
    expect(screen.queryByText(/vous déconnecte/)).toBeNull();
  });

});

describe('DevicesPage, cut of the current device', () => {
  it('goes back to sign-in once the current device is cut and confirmed', async () => {
    server.use(devicesListed);
    const cut = fakeCut();
    renderPage();
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Couper Chrome sur Windows/ }));
    await user.click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(await screen.findByText('Écran de connexion')).toBeTruthy();
    expect(cut).toEqual(['d2']);
  });

});

describe('DevicesPage, cut refused', () => {
  it('shows the refusal and reads the list again when the device is already gone', async () => {
    server.use(devicesListed, http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })), deviceAlreadyGone);
    renderPage();
    await userEvent.setup().click(await screen.findByRole('button', { name: /Couper Firefox sur Linux/ }));
    expect((await screen.findByRole('alert')).textContent).toContain("Cet appareil n'est plus connecté.");
  });
});
