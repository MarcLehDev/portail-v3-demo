import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { signIn, SignInError, signInMessage, type SignInInput } from './session';

const INPUT: SignInInput = { password: 'secret', code: '123456', trustedDevice: false, returnUrl: '/mails' };

function answer(_status: number, _body: object): void {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/session', () => HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } })),
  );
}

async function failure(_status: number): Promise<SignInError> {
  answer(_status, { title: 'Refus.', status: _status });
  return (await signIn(INPUT).catch((_error: unknown) => _error)) as SignInError;
}

describe('signIn', () => {
  it('returns the local path the API sends back', async () => {
    answer(200, { redirectTo: '/mails' });
    expect(await signIn(INPUT)).toBe('/mails');
  });

  it('sends the credentials, the trusted-device choice and the return address', async () => {
    let body: unknown = null;
    server.use(
      http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
      http.post('/api/v1/session', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ redirectTo: '/' });
      }),
    );
    await signIn(INPUT);
    expect(body).toEqual(INPUT);
  });

  it.each([[401], [423], [429], [500]])('raises a SignInError carrying the status %i', async (_status: number) => {
    const error: SignInError = await failure(_status);
    expect([error instanceof SignInError, error.status]).toEqual([true, _status]);
  });
});

describe('signInMessage', () => {
  it.each([
    [401, 'Identifiants ou code invalides.'],
    [423, 'Trop de tentatives. Réessayez dans quelques minutes.'],
    [429, 'Trop de tentatives. Réessayez dans quelques minutes.'],
    [500, 'Connexion impossible pour le moment. Réessayez dans un instant.'],
  ])('says the right thing for %i', (_status: number, _text: string) => {
    expect(signInMessage(_status)).toBe(_text);
  });
});
