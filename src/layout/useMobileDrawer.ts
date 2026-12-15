import { useEffect, useRef, useState, type RefObject } from 'react';

/** The drawer of the menu on a phone, with the refs its elements need. */
export interface MobileDrawer {
  open: boolean;
  openerRef: RefObject<HTMLButtonElement | null>;
  drawerRef: RefObject<HTMLDialogElement | null>;
  openDrawer: () => void;
  /** Closes it. Also what the dialog calls when the browser closes it itself (Escape). */
  close: () => void;
}

interface DrawerState {
  open: boolean;
  mobile: boolean;
}

/**
 * Keeps the native <dialog> in step with the state: showModal() when it opens, close() when it closes. The browser then
 * traps the focus, makes the page inert, closes on Escape and gives the focus back to the button that opened it.
 */
function useDialogSync(_open: boolean, _dialog: RefObject<HTMLDialogElement | null>): void {
  useEffect(() => {
    const dialog: HTMLDialogElement | null = _dialog.current;
    if (!dialog) return;
    if (_open && !dialog.open) {
      dialog.showModal();
      // Chrome starts on the scrolling box that holds the menu, not on its first button: the close button is asked for explicitly.
      dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
    }
    if (!_open && dialog.open) dialog.close();
  }, [_open, _dialog]);
}

/** When the screen gets wide, the close button the focus was on disappears: the focus then goes to the page. */
function useFocusOnWide(_mobile: boolean, _main: RefObject<HTMLElement | null>): void {
  const wasMobile = useRef<boolean>(_mobile);
  useEffect(() => {
    const lost: boolean = !document.activeElement || document.activeElement === document.body;
    if (wasMobile.current && !_mobile && lost) _main.current?.focus();
    wasMobile.current = _mobile;
  }, [_mobile, _main]);
}

/**
 * State of the drawer of the menu. It exists on a phone only: when the screen gets wide it closes, and it does not
 * reopen by itself when the screen gets narrow again.
 */
export function useMobileDrawer(_mobile: boolean, _main: RefObject<HTMLElement | null>): MobileDrawer {
  const [state, setState] = useState<DrawerState>({ open: false, mobile: _mobile });
  if (state.mobile !== _mobile) setState({ open: false, mobile: _mobile });
  const open: boolean = state.open && state.mobile === _mobile;
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDialogElement | null>(null);
  const close = (): void => setState((_previous: DrawerState) => ({ ..._previous, open: false }));
  useDialogSync(open, drawerRef);
  useFocusOnWide(_mobile, _main);
  const openDrawer = (): void => setState({ open: _mobile, mobile: _mobile });
  return { open, openerRef, drawerRef, openDrawer, close };
}
