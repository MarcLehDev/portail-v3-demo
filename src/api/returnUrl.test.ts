import { isLocalPath, loginUrl, safeReturnUrl } from './returnUrl';

describe('isLocalPath', () => {
  it.each(['/', '/mails', '/Profil/Appareils?x=1#a'])('accepts %s', (_value: string) => {
    expect(isLocalPath(_value)).toBe(true);
  });

  it.each(['https://exemple.org', '//exemple.org', '/\\exemple.org', 'mails', '', '/a\\b', '/a\nb', 'javascript:alert(1)'])(
    'refuses %j',
    (_value: string) => {
      expect(isLocalPath(_value)).toBe(false);
    },
  );

  it.each([null, undefined])('refuses %s', (_value: null | undefined) => {
    expect(isLocalPath(_value)).toBe(false);
  });
});

describe('safeReturnUrl', () => {
  it('keeps a local path', () => {
    expect(safeReturnUrl('/mails')).toBe('/mails');
  });

  it('falls back to the home page for an external address', () => {
    expect(safeReturnUrl('https://exemple.org')).toBe('/');
  });
});

describe('loginUrl', () => {
  it('encodes the page to come back to', () => {
    expect(loginUrl('/Profil/Appareils?a=1&b=2')).toBe('/Login?ReturnUrl=%2FProfil%2FAppareils%3Fa%3D1%26b%3D2');
  });

  it('never carries an external address', () => {
    expect(loginUrl('//exemple.org')).toBe('/Login?ReturnUrl=%2F');
  });
});
