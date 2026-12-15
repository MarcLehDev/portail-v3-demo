import { describe, expect, it } from 'vitest';
import { pathWithoutBase, routerBasename } from './basePath';

describe('routerBasename', () => {
  it('is empty at the root of a domain', () => {
    expect(routerBasename('/')).toBe('');
  });

  it('drops the trailing slash of a sub-path, as the router expects', () => {
    expect(routerBasename('/portail-v3-demo/')).toBe('/portail-v3-demo');
  });
});

describe('pathWithoutBase', () => {
  it('leaves the path alone without a base', () => {
    expect(pathWithoutBase('/Charte', '')).toBe('/Charte');
  });

  it('removes the base the browser address carries', () => {
    expect(pathWithoutBase('/portail-v3-demo/Charte', '/portail-v3-demo')).toBe('/Charte');
  });

  it('gives the root back when the address is the base itself', () => {
    expect(pathWithoutBase('/portail-v3-demo', '/portail-v3-demo')).toBe('/');
  });

  it('does not cut a path that only looks like the base', () => {
    expect(pathWithoutBase('/portail-v3-demonstration', '/portail-v3-demo')).toBe('/portail-v3-demonstration');
  });
});
