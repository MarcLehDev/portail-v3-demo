import { useEffect, useId, useRef, type JSX, type ReactNode } from 'react';
import { CreatedResult } from './CreatedResult';
import { SheetFields } from './SheetFields';
import type { SheetConfig, SheetMode } from './sheetTypes';
import { useSheetForm, type SheetForm } from './useSheetForm';

export interface SheetDialogProps<T> {
  sheet: SheetConfig<T>;
  mode: SheetMode;
  /** The row to modify or to copy; null for an addition. */
  row: T | null;
  /** Called once the dialog is closed, whoever closed it (a button, Escape, a saved sheet). */
  onClose: () => void;
}

interface BodyProps<T> {
  sheet: SheetConfig<T>;
  mode: SheetMode;
  row: T | null;
  form: SheetForm;
  idPrefix: string;
}

function SheetBody<T>({ sheet, mode, row, form, idPrefix }: BodyProps<T>): ReactNode {
  if (sheet.renderSheet) return sheet.renderSheet({ mode, row, values: form.values, onChange: form.onChange, errors: form.errors });
  return <SheetFields fields={sheet.fields} values={form.values} errors={form.errors} onChange={form.onChange} idPrefix={idPrefix} />;
}

function Footer({ pending, onCancel }: { pending: boolean; onCancel: () => void }): JSX.Element {
  return (
    <div className="fiche-pied">
      <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
      <button type="submit" className="btn" disabled={pending}>Enregistrer</button>
    </div>
  );
}

function Created<T>({ sheet, text, close }: { sheet: SheetConfig<T>; text: string; close: () => void }): JSX.Element {
  return <div className="fiche-corps">{sheet.renderCreated ? sheet.renderCreated(text, close) : <CreatedResult label={sheet.resultLabel ?? 'Résultat'} value={text} onClose={close} />}</div>;
}

/**
 * The sheet of a management screen, in a native <dialog> opened with showModal(): the browser traps the focus, closes on
 * Escape and gives the focus back to the button that opened it. Handles « Ajouter », « Modifier » and « Dupliquer ».
 */
export function SheetDialog<T>({ sheet, mode, row, onClose }: SheetDialogProps<T>): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const id: string = useId();
  const close = (): void => dialogRef.current?.close();
  const form: SheetForm = useSheetForm(sheet, mode, row, id, close);
  useEffect(() => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, []);
  return (
    <dialog ref={dialogRef} className="fiche" aria-labelledby={`${id}-titre`} onClose={onClose}>
      <form onSubmit={form.onSubmit} noValidate>
        <div className="fiche-tete">
          <h2 id={`${id}-titre`}>{sheet.titles[mode]}</h2>
          {form.created === null ? <button type="button" className="lien-action" onClick={close}>Fermer</button> : null}
        </div>
        {form.created !== null ? <Created sheet={sheet} text={form.created} close={close} /> : (
          <>
            <div className="fiche-corps">
              {form.saveError ? <p className="erreur" role="alert">{form.saveError}</p> : null}
              <SheetBody sheet={sheet} mode={mode} row={row} form={form} idPrefix={id} />
            </div>
            <Footer pending={form.pending} onCancel={close} />
          </>
        )}
      </form>
    </dialog>
  );
}
