import { act, renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { installMatchMedia, type FakeScreen } from '../test/matchMedia';
import { useMediaQuery } from './useMediaQuery';

afterEach(() => vi.unstubAllGlobals());

describe('useMediaQuery', () => {
  it('tells whether the query matches now', () => {
    installMatchMedia(true);
    expect(renderHook(() => useMediaQuery('(max-width: 1100px)')).result.current).toBe(true);
  });

  it('follows the screen when it changes', () => {
    const screen: FakeScreen = installMatchMedia(true);
    const { result } = renderHook(() => useMediaQuery('(max-width: 1100px)'));
    act(() => screen.setMatches(false));
    expect(result.current).toBe(false);
  });

  it('says no where the browser cannot answer', () => {
    expect(renderHook(() => useMediaQuery('(max-width: 1100px)')).result.current).toBe(false);
  });
});
