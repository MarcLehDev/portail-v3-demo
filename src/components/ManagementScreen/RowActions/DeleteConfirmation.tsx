import type { JSX } from 'react';

interface DeleteConfirmationProps {
  /** Consequence of the deletion, given by the screen. */
  message: string;
  /** True while the action runs: both buttons wait. */
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** The confirmation drawn in the cell of a row, in place of its buttons: the consequence, then « Confirmer » and « Annuler ». */
export function DeleteConfirmation({ message, pending, onConfirm, onCancel }: DeleteConfirmationProps): JSX.Element {
  return (
    <span role="group" aria-label="Confirmation" className="actions-ligne">
      <span className="secondaire">{message}</span>
      <button type="button" className="lien-action danger" onClick={onConfirm} disabled={pending}>Confirmer</button>
      <button type="button" className="lien-action" onClick={onCancel} disabled={pending}>Annuler</button>
    </span>
  );
}
