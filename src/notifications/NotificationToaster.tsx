import type { CSSProperties, JSX } from 'react';
import { Toaster } from 'sonner';
import 'sonner/dist/styles.css';

const MAX_SHOWN: number = 5;

/** Sonner puts the close button on the left corner by default; these variables move it to the right one. */
const CLOSE_BUTTON_RIGHT = {
  '--toast-close-button-start': 'unset',
  '--toast-close-button-end': '0',
  '--toast-close-button-transform': 'translate(35%, -35%)',
} as CSSProperties;

/**
 * The fixed place of the frame where notify() shows its notifications (Sonner): bottom left like the current portal, a
 * colour over the whole toast by level, a close button on the right, five at most, all listed (not stacked) and lifted above the sign-out button.
 */
export function NotificationToaster(): JSX.Element {
  return (
    <Toaster
      position="bottom-left"
      visibleToasts={MAX_SHOWN}
      expand
      offset={{ bottom: 56, left: 16 }}
      richColors
      closeButton
      style={CLOSE_BUTTON_RIGHT}
      containerAriaLabel="Notifications"
      toastOptions={{ closeButtonAriaLabel: 'Fermer la notification' }}
    />
  );
}
