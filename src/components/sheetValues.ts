import type { SheetField, SheetValues } from './sheetTypes';

/** The values of an empty sheet: nothing in a field, the first choice in a select (what the browser shows it on). */
export function blankValues(_fields: SheetField[]): SheetValues {
  const values: SheetValues = {};
  for (const field of _fields) values[field.name] = field.kind === 'select' ? (field.options?.[0]?.value ?? '') : '';
  return values;
}
