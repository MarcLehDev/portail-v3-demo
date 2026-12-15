import { act, renderHook } from '@testing-library/react';
import { storageKey, useStoredLayout, type DisplayClass, type StoredLayout } from './useStoredLayout';

const LAYOUT: StoredLayout = { order: ['b', 'a'], columns: { a: 6, b: 3 }, hidden: ['a'] };

function store(_displayClass: DisplayClass, _raw: string): void {
  localStorage.setItem(storageKey(_displayClass), _raw);
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('useStoredLayout, reading', () => {
  it('has no layout when nothing is stored', () => {
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    expect(result.current[0]).toBeNull();
  });

  it('reads a layout written by the current portal, French keys included', () => {
    store('ordinateur', '{"ordre":["b","a"],"colonnes":{"a":6,"b":3},"masquees":["a"]}');
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    expect(result.current[0]).toEqual(LAYOUT);
  });

  it('reads an older layout without hidden list as hiding nothing', () => {
    store('ordinateur', '{"ordre":["a"],"colonnes":{"a":6}}');
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    expect(result.current[0]?.hidden).toEqual([]);
  });

  it.each(['pas du json', '{"ordre":"a"}', '{"ordre":["a"],"colonnes":[]}', '{"ordre":["a"],"colonnes":{},"masquees":[1]}', '42'])(
    'has no layout, and no exception, for %s',
    (_raw: string) => {
      store('mobile', _raw);
      const { result } = renderHook(() => useStoredLayout('mobile'));
      expect(result.current[0]).toBeNull();
    },
  );

});

describe('useStoredLayout, display classes', () => {
  it('keeps one layout per display class and reads the other one when the class changes', () => {
    store('ordinateur', '{"ordre":["a"],"colonnes":{"a":6}}');
    store('mobile', '{"ordre":["z"],"colonnes":{"z":6}}');
    const { result, rerender } = renderHook(({ c }: { c: DisplayClass }) => useStoredLayout(c), {
      initialProps: { c: 'ordinateur' as DisplayClass },
    });
    expect(result.current[0]?.order).toEqual(['a']);
    rerender({ c: 'mobile' });
    expect(result.current[0]?.order).toEqual(['z']);
  });
});

describe('useStoredLayout, saving and resetting', () => {
  it('saves the layout under the key of its class, in the format of the current portal, and returns it', () => {
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    act(() => result.current[1](LAYOUT));
    expect(result.current[0]).toEqual(LAYOUT);
    expect(JSON.parse(localStorage.getItem('portail.accueil.disposition.ordinateur') ?? 'null')).toEqual({
      ordre: ['b', 'a'],
      colonnes: { a: 6, b: 3 },
      masquees: ['a'],
    });
    expect(localStorage.getItem(storageKey('mobile'))).toBeNull();
  });

  it('writes the hidden list even when it is empty: a missing one means « hidden by default » for the current portal', () => {
    const { result } = renderHook(() => useStoredLayout('mobile'));
    act(() => result.current[1]({ ...LAYOUT, hidden: [] }));
    expect(JSON.parse(localStorage.getItem(storageKey('mobile')) ?? '{}')).toHaveProperty('masquees', []);
  });

});

describe('useStoredLayout, refusing storage and reset', () => {
  it('still personalises the session when the storage refuses the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('plein', 'QuotaExceededError');
    });
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    act(() => result.current[1](LAYOUT));
    expect(result.current[0]).toEqual(LAYOUT);
  });

  it('resets only its own class: the key is erased and the layout is gone', () => {
    store('ordinateur', '{"ordre":["a"],"colonnes":{"a":6}}');
    store('mobile', '{"ordre":["z"],"colonnes":{"z":6}}');
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    act(() => result.current[2]());
    expect(result.current[0]).toBeNull();
    expect(localStorage.getItem(storageKey('ordinateur'))).toBeNull();
    expect(localStorage.getItem(storageKey('mobile'))).not.toBeNull();
  });

  it('resets without exception when the storage refuses', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('refusé', 'SecurityError');
    });
    const { result } = renderHook(() => useStoredLayout('ordinateur'));
    act(() => result.current[2]());
    expect(result.current[0]).toBeNull();
  });
});
