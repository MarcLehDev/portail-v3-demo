import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { HOME_PHONE_QUERY, PHONE_MAX_WIDTH, useDisplayClass } from './displayClass';

afterEach(() => vi.unstubAllGlobals());

function stubScreen(_matchesQuery: string): string[] {
  const asked: string[] = [];
  vi.stubGlobal('matchMedia', (_query: string) => {
    asked.push(_query);
    return { matches: _query === _matchesQuery, addEventListener: () => undefined, removeEventListener: () => undefined };
  });
  return asked;
}

describe('useDisplayClass', () => {
  it('uses the threshold of the current portal: 900 px', () => {
    expect(PHONE_MAX_WIDTH).toBe(900);
    const asked: string[] = stubScreen('(max-width: 900px)');
    expect(renderHook(() => useDisplayClass()).result.current).toBe('mobile');
    expect(asked).toContain('(max-width: 900px)');
  });

  it('is the computer class above the threshold', () => {
    stubScreen('(max-width: 1px)');
    expect(renderHook(() => useDisplayClass()).result.current).toBe('ordinateur');
    expect(HOME_PHONE_QUERY).toBe('(max-width: 900px)');
  });
});
