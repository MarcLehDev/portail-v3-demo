/** Key of the width of the right panel in the browser storage, the same as the current portal. */
export const PANEL_KEY: string = 'portail.navigation.panneau';

/** True when the user reduced the right panel to its rail. A missing, unknown or unreadable value gives the full panel. */
export function readPanelReduced(): boolean {
  try {
    return window.localStorage.getItem(PANEL_KEY) === 'reduit';
  } catch {
    return false;
  }
}

/** Remembers the width chosen. A browser that refuses the storage is not an error: the choice then lasts for the session only. */
export function writePanelReduced(_reduced: boolean): void {
  try {
    window.localStorage.setItem(PANEL_KEY, _reduced ? 'reduit' : 'complet');
  } catch {
    /* The panel stays usable for this session. */
  }
}
