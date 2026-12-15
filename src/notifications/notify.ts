import { toast } from 'sonner';

export type NotificationLevel = 'success' | 'info' | 'warning' | 'error';

/** The button a notification can carry (« Annuler », « Réessayer »): the callback runs, then the notification closes. */
export type NotificationAction = { label: string; onAction?: () => void };

/** What a caller gives to notify(). */
export type NotificationInput = { level: NotificationLevel; title: string; detail?: string; action?: NotificationAction };

const DELAYS_MS: Record<NotificationLevel, number> = { success: 6000, info: 6000, warning: 8000, error: Infinity };

/**
 * Shows a notification in the toaster of the frame. An error stays until it is closed, the other levels disappear by
 * themselves (6 s, 8 s for a warning); an unknown level becomes an information.
 */
export function notify(_input: NotificationInput): void {
  const level: NotificationLevel = _input.level in DELAYS_MS ? _input.level : 'info';
  toast[level](_input.title, {
    description: _input.detail,
    duration: DELAYS_MS[level],
    action: _input.action && { label: _input.action.label, onClick: () => _input.action?.onAction?.() },
  });
}
