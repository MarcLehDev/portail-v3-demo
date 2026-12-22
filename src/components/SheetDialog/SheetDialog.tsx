import type { JSX, ReactNode } from 'react';
import { CreatedResult } from './CreatedResult';
import { SheetFields } from './SheetFields';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from './SheetFrame';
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

function Created<T>({ sheet, text, close }: { sheet: SheetConfig<T>; text: string; close: () => void }): JSX.Element {
  return <div className="fiche-corps">{sheet.renderCreated ? sheet.renderCreated(text, close) : <CreatedResult label={sheet.resultLabel ?? 'Résultat'} value={text} onClose={close} />}</div>;
}

/**
 * The sheet of a management screen, in a native <dialog> opened with showModal(): the browser traps the focus, closes on
 * Escape and gives the focus back to the button that opened it. Handles « Ajouter », « Modifier » and « Dupliquer ».
 */
export function SheetDialog<T>({ sheet, mode, row, onClose }: SheetDialogProps<T>): JSX.Element {
  const frame = useSheetFrame();
  const form: SheetForm = useSheetForm(sheet, mode, row, frame.id, frame.close);
  return (
    <SheetFrame {...frame} title={sheet.titles[mode]} onClose={onClose} onSubmit={form.onSubmit} closable={form.created === null}>
      {form.created !== null ? <Created sheet={sheet} text={form.created} close={frame.close} /> : (
        <>
          <SheetFrameBody refusal={form.saveError}>
            <SheetBody sheet={sheet} mode={mode} row={row} form={form} idPrefix={frame.id} />
          </SheetFrameBody>
          <SheetFrameFooter submitLabel="Enregistrer" pending={form.pending} onCancel={frame.close} />
        </>
      )}
    </SheetFrame>
  );
}