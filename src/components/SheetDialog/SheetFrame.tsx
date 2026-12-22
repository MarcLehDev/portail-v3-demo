import { useEffect, useId, useRef, type JSX, type ReactNode, type RefObject, type SyntheticEvent } from 'react';
import { Icon } from '../Icon';

/** What a sheet needs to know about its frame: the id its titles hang on, and how to close it. */
export interface SheetFrameHandle {
  dialogRef: RefObject<HTMLDialogElement | null>;
  id: string;
  close: () => void;
}

/** The native dialog behind a sheet: opened with showModal() once mounted, closed from anywhere through `close`. */
export function useSheetFrame(): SheetFrameHandle {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const id: string = useId();
  useEffect(() => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, []);
  return { dialogRef, id, close: (): void => dialogRef.current?.close() };
}

export interface SheetFrameProps extends SheetFrameHandle {
  title: string;
  /** Called once the dialog is closed, whoever closed it (a button, Escape, a saved sheet). */
  onClose: () => void;
  onSubmit: (_event: SyntheticEvent) => void;
  /** A cross (« Fermer ») in the title bar; a sheet that shows a one-time result draws its own way to close. */
  closable?: boolean;
  children: ReactNode;
}

/** The frame of every sheet: a native modal <dialog> with its title bar; what follows the title (body, footer) is the sheet's. */
export function SheetFrame({ dialogRef, id, close, title, onClose, onSubmit, closable = true, children }: SheetFrameProps): JSX.Element {
  return (
    <dialog ref={dialogRef} className="fiche" aria-labelledby={`${id}-titre`} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate>
        <div className="fiche-tete">
          <h2 id={`${id}-titre`}>{title}</h2>
          {closable ? <button type="button" className="fermer-fiche" aria-label="Fermer" title="Fermer" onClick={close}><Icon name="x" /></button> : null}
        </div>
        {children}
      </form>
    </dialog>
  );
}

/** The body of a sheet: the general refusal of a save above the sheet's own fields. */
export function SheetFrameBody({ refusal, children }: { refusal: string | null; children: ReactNode }): JSX.Element {
  return (
    <div className="fiche-corps">
      {refusal ? <p className="erreur" role="alert">{refusal}</p> : null}
      {children}
    </div>
  );
}

export interface SheetFrameFooterProps {
  submitLabel: string;
  /** True while a save is under way: the submit button is disabled, so a double click saves once. */
  pending: boolean;
  onCancel: () => void;
  /** The submit button is drawn in the danger colour: the sheet confirms something that cannot be undone. */
  danger?: boolean;
  /** An action of the sheet that is not its submit (« Supprimer »): drawn at the left of the footer, apart from « Annuler » and the submit button. */
  extra?: ReactNode;
}

/** The footer of a sheet: « Annuler » and the submit button, always in the same place. */
export function SheetFrameFooter({ submitLabel, pending, onCancel, danger = false, extra = null }: SheetFrameFooterProps): JSX.Element {
  return (
    <div className="fiche-pied">
      {extra ? <span className="fiche-pied-gauche">{extra}</span> : null}
      <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
      <button type="submit" className={danger ? 'btn btn-danger' : 'btn'} disabled={pending}>{submitLabel}</button>
    </div>
  );
}
