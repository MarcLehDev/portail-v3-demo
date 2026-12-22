import type { SheetErrors, SheetField, SheetValues } from './sheetTypes';

/** The first rule a value breaks, as the sentence the user reads, or null when the value is valid. */
function firstError(_field: SheetField, _value: string): string | null {
  if (_field.required && _value.trim() === '') return `Le champ « ${_field.label} » est obligatoire.`;
  if (_field.maxLength !== undefined && _value.length > _field.maxLength) {
    return `Le champ « ${_field.label} » ne doit pas dépasser ${_field.maxLength} caractères.`;
  }
  if (_field.pattern && _value !== '' && !_field.pattern.test.test(_value)) return _field.pattern.message;
  return null;
}

/**
 * Checks the values of a sheet against the rules its fields declare. Returns one message per field in error (the first rule
 * broken: required, then length, then pattern); an empty object means the sheet can be saved.
 */
export function validateSheet(_fields: SheetField[], _values: SheetValues): SheetErrors {
  const errors: SheetErrors = {};
  for (const field of _fields) {
    const message: string | null = firstError(field, _values[field.name] ?? '');
    if (message) errors[field.name] = message;
  }
  return errors;
}
