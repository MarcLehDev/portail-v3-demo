import { loginSchema } from './loginSchema';

function check(_password: string, _code: string): boolean {
  return loginSchema.safeParse({ password: _password, code: _code, trustedDevice: false }).success;
}

describe('loginSchema', () => {
  it('refuses an empty password', () => {
    expect(check('', '123456')).toBe(false);
  });

  it('accepts a six-digit code', () => {
    expect(check('secret', '123456')).toBe(true);
  });

  it.each(['12345', '1234567', '12345a', ''])('refuses the code "%s"', (_code: string) => {
    expect(check('secret', _code)).toBe(false);
  });

  it.each(['ABCDE-FGHJK', 'abcde-fghjk', 'ABCDEFGHJK', 'ABCDE FGHJK'])('accepts the recovery code "%s"', (_code: string) => {
    expect(check('secret', _code)).toBe(true);
  });

  it('refuses a recovery code of the wrong length', () => {
    expect(check('secret', 'ABCDE-FGHJ')).toBe(false);
  });
});
