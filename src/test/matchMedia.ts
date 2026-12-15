import { vi } from 'vitest';

/** Handle on the fake screen installed by `installMatchMedia`: tests switch it between phone and computer. */
export interface FakeScreen {
  setMatches: (_matches: boolean) => void;
}

class FakeMediaQueryList {
  matches: boolean;
  private readonly m_listeners: Set<() => void> = new Set();

  constructor(_matches: boolean) {
    this.matches = _matches;
  }

  addEventListener(_name: string, _listener: () => void): void {
    this.m_listeners.add(_listener);
  }

  removeEventListener(_name: string, _listener: () => void): void {
    this.m_listeners.delete(_listener);
  }

  change(_matches: boolean): void {
    this.matches = _matches;
    for (const listener of this.m_listeners) listener();
  }
}

/** Replaces `window.matchMedia` (absent from jsdom) by one query that matches or not, until `vi.unstubAllGlobals()`. */
export function installMatchMedia(_matches: boolean): FakeScreen {
  const list: FakeMediaQueryList = new FakeMediaQueryList(_matches);
  vi.stubGlobal('matchMedia', () => list);
  return { setMatches: (_value: boolean) => list.change(_value) };
}
