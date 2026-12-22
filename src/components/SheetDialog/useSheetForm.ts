import { useState, type SyntheticEvent } from 'react';
import type { SheetConfig, SheetErrors, SheetField, SheetMode, SheetValues } from './sheetTypes';
import { blankValues } from './sheetValues';
import { validateSheet } from './validateSheet';

const SAVE_FAILED: string = "L'enregistrement a échoué. Réessayez.";

/** What the dialog needs to draw and drive the sheet. */
export interface SheetForm {
  values: SheetValues;
  errors: SheetErrors;
  /** Why the last save was refused; null when it was not. */
  saveError: string | null;
  pending: boolean;
  /** The text the save returned, shown once; null before. */
  created: string | null;
  onChange: (_name: string, _value: string) => void;
  onSubmit: (_event: SyntheticEvent) => void;
}

interface FormState {
  values: SheetValues;
  errors: SheetErrors;
  saveError: string | null;
  pending: boolean;
  created: string | null;
}

function initialState<T>(_sheet: SheetConfig<T>, _mode: SheetMode, _row: T | null): FormState {
  const filled: SheetValues = _row && _mode !== 'add' ? _sheet.toValues(_row) : {};
  return { values: { ...blankValues(_sheet.fields), ...filled }, errors: {}, saveError: null, pending: false, created: null };
}

function focusFirstInError(_fields: SheetField[], _errors: SheetErrors, _idPrefix: string): void {
  const first: SheetField | undefined = _fields.find((_f: SheetField) => _errors[_f.name] !== undefined);
  if (first) document.getElementById(`${_idPrefix}-${first.name}`)?.focus();
}

/**
 * The state of a sheet: its values, what validation and saving say, and the submit that chains them. A modification saves with
 * its row, an addition and a duplication with none. A refused save keeps the entry; a returned text becomes the result view.
 */
export function useSheetForm<T>(_sheet: SheetConfig<T>, _mode: SheetMode, _row: T | null, _idPrefix: string, _close: () => void): SheetForm {
  const [state, setState] = useState<FormState>(() => initialState(_sheet, _mode, _row));
  const patch = (_part: Partial<FormState>): void => setState((_s: FormState) => ({ ..._s, ..._part }));
  const onChange = (_name: string, _value: string): void => setState((_s: FormState) => ({ ..._s, values: { ..._s.values, [_name]: _value } }));
  const save = async (): Promise<void> => {
    patch({ pending: true, saveError: null });
    try {
      const result: unknown = await _sheet.onSave(state.values, _mode === 'edit' ? _row : null);
      if (typeof result === 'string') patch({ created: result, pending: false });
      else _close();
    } catch (_error: unknown) {
      patch({ saveError: _error instanceof Error && _error.message ? _error.message : SAVE_FAILED, pending: false });
    }
  };
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    const errors: SheetErrors = validateSheet(_sheet.fields, state.values);
    patch({ errors });
    if (Object.keys(errors).length > 0) focusFirstInError(_sheet.fields, errors, _idPrefix);
    else void save();
  };
  return { ...state, onChange, onSubmit };
}
