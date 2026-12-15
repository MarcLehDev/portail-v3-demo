import { beforeEach, describe, expect, it } from 'vitest';
import { readCharte } from '../api/charte';
import { readSession, signOut } from '../api/currentSession';
import { readDevices, revokeDevice } from '../api/devices';
import { readHomeWidgets } from '../api/home';
import { signIn, SignInError } from '../api/session';
import { server } from '../test/server';
import { createDemoHandlers } from './demoHandlers';

import { DEMO_CODE, DEMO_PASSWORD } from './demoData';

const CREDENTIALS = { password: DEMO_PASSWORD, code: DEMO_CODE, trustedDevice: false };

beforeEach(() => {
  window.sessionStorage.clear();
  server.use(...createDemoHandlers(window.sessionStorage));
});

describe('demo sign-in', () => {
  it('refuses to read the session before anyone signs in', async () => {
    await expect(readSession(false)).rejects.toThrow('401');
  });

  it('accepts the credentials shown in the banner, and sends the user to the home page', async () => {
    await expect(signIn(CREDENTIALS)).resolves.toBe('/');
    await expect(readSession(false)).resolves.toMatchObject({ trustedDevice: false });
  });

  it('brings the user back to the page they asked for, when it is local', async () => {
    await expect(signIn({ ...CREDENTIALS, returnUrl: '/Charte' })).resolves.toBe('/Charte');
  });

  it('ignores a return address that leaves the site', async () => {
    await expect(signIn({ ...CREDENTIALS, returnUrl: '//elsewhere.invalid' })).resolves.toBe('/');
  });

  it('keeps the session across a page reload, which only the storage survives', async () => {
    await signIn(CREDENTIALS);
    server.resetHandlers();
    server.use(...createDemoHandlers(window.sessionStorage));
    await expect(readSession(false)).resolves.toBeDefined();
  });

});

describe('demo sign-in refusals and sign-out', () => {
  it('refuses a wrong password the way the real API does', async () => {
    const attempt: Promise<string> = signIn({ ...CREDENTIALS, password: 'autre' });
    await expect(attempt).rejects.toBeInstanceOf(SignInError);
  });

  it('refuses a wrong code even with the right password', async () => {
    await expect(signIn({ ...CREDENTIALS, code: '000000' })).rejects.toBeInstanceOf(SignInError);
    await expect(readSession(false)).rejects.toThrow('401');
  });

  it('ends the session on sign-out', async () => {
    await signIn(CREDENTIALS);
    await signOut();
    await expect(readSession(false)).rejects.toThrow('401');
  });
});

describe('demo data behind the session', () => {
  it('answers 401 to the protected reads while signed out', async () => {
    await expect(readCharte()).rejects.toThrow();
    await expect(readHomeWidgets()).rejects.toThrow();
    await expect(readDevices()).rejects.toThrow();
  });

  it('lists fictitious widgets with distinct ids once signed in', async () => {
    await signIn(CREDENTIALS);
    const ids: string[] = (await readHomeWidgets()).map((w) => w.id);
    expect(ids.length).toBeGreaterThanOrEqual(4);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('serves the charter with colours and icons', async () => {
    await signIn(CREDENTIALS);
    const charte = await readCharte();
    expect(charte.colors.length).toBeGreaterThan(5);
    expect(charte.icons.length).toBeGreaterThan(5);
  });

  it('cuts a device and no longer lists it', async () => {
    await signIn(CREDENTIALS);
    const before = await readDevices();
    const other = before.find((d) => !d.isCurrent);
    await revokeDevice(other?.id ?? '');
    expect((await readDevices()).map((d) => d.id)).not.toContain(other?.id);
  });
});
