import { vi } from 'vitest';
import { PANEL_KEY, readPanelReduced, writePanelReduced } from './panelPreference';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('panel preference', () => {
  it('is the full panel when nothing was chosen', () => {
    expect(readPanelReduced()).toBe(false);
  });

  it('remembers the reduced panel and the restored one, under the key of the current portal', () => {
    writePanelReduced(true);
    expect(window.localStorage.getItem('portail.navigation.panneau')).toBe('reduit');
    expect(readPanelReduced()).toBe(true);
    writePanelReduced(false);
    expect(window.localStorage.getItem(PANEL_KEY)).toBe('complet');
    expect(readPanelReduced()).toBe(false);
  });

  it('falls back to the full panel on a value it does not know', () => {
    window.localStorage.setItem(PANEL_KEY, '{cassé');
    expect(readPanelReduced()).toBe(false);
  });

  it('stays usable when the browser refuses the storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Stockage refusé');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Stockage refusé');
    });
    expect(readPanelReduced()).toBe(false);
    expect(() => writePanelReduced(true)).not.toThrow();
  });
});
