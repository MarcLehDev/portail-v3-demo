import { z } from 'zod';
import './zodConfig';

describe('zodConfig', () => {
  it('turns off the code generation probe, which a strict CSP reports as a violation even though Zod swallows it', () => {
    expect(z.core.globalConfig.jitless).toBe(true);
  });
});
