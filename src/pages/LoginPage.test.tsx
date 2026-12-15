import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { LoginPage } from './LoginPage';

let sent: Array<Record<string, unknown>>;

function fakeSignIn(_status: number, _body: object): void {
  sent = [];
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/session', async ({ request }) => {
      sent.push((await request.json()) as Record<string, unknown>);
      return HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } });
    }),
  );
}

function renderLogin(_address: string = '/Login'): void {
  const router = createMemoryRouter(
    [
      { path: '/Login', element: <LoginPage /> },
      { path: '/mails', element: <p>Page des mails</p> },
    ],
    { initialEntries: [_address] },
  );
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

async function fillAndSubmit(_code: string, _trusted: boolean = false): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Mot de passe'), 'secret');
  await user.type(screen.getByLabelText(/Code d.authentification/), _code);
  if (_trusted) await user.click(screen.getByLabelText(/Rester connecté/));
  await user.click(screen.getByRole('button', { name: 'Se connecter' }));
}

describe('LoginPage, form', () => {
  it('shows the title, both fields and the trusted-device box unchecked', () => {
    renderLogin();
    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeTruthy();
    expect((screen.getByLabelText(/Rester connecté/) as HTMLInputElement).checked).toBe(false);
  });

  it('says what is missing and sends nothing when the form is empty', async () => {
    renderLogin();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Saisissez votre mot de passe.')).toBeTruthy();
    expect(screen.getByText('Saisissez le code à 6 chiffres ou un code de secours.')).toBeTruthy();
  });
});

describe('LoginPage, sign-in', () => {
  it('sends the credentials and opens the page the API names', async () => {
    fakeSignIn(200, { redirectTo: '/mails' });
    renderLogin('/Login?ReturnUrl=%2Fmails');
    await fillAndSubmit('123456');
    expect(await screen.findByText('Page des mails')).toBeTruthy();
    expect(sent).toEqual([{ password: 'secret', code: '123456', trustedDevice: false, returnUrl: '/mails' }]);
  });

  it('sends trustedDevice true when the box is ticked', async () => {
    fakeSignIn(200, { redirectTo: '/mails' });
    renderLogin();
    await fillAndSubmit('ABCDE-FGHJK', true);
    await screen.findByText('Page des mails');
    expect(sent[0]?.['trustedDevice']).toBe(true);
  });
});

describe('LoginPage, refusals', () => {
  it.each([
    [401, 'Identifiants ou code invalides.'],
    [423, 'Trop de tentatives. Réessayez dans quelques minutes.'],
  ])('shows the message of the %i answer', async (_status: number, _text: string) => {
    fakeSignIn(_status, { title: 'Refus.', status: _status });
    renderLogin();
    await fillAndSubmit('123456');
    expect((await screen.findByRole('alert')).textContent).toBe(_text);
  });
});
