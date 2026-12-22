import type { ReactNode } from 'react';

/** The kinds of field a sheet can declare. */
export type FieldKind = 'text' | 'textarea' | 'select' | 'datetime';

/** One choice of a `select` field. */
export interface SheetOption {
  value: string;
  label: string;
}

/** One field of a sheet, declared by the screen: its label, its kind and the rules its value must follow. */
export interface SheetField {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  maxLength?: number;
  /** Width of a short text, in characters; a text without it takes the whole line. */
  size?: number;
  /** A value that is filled in must match; `message` is what the user reads when it does not. */
  pattern?: { test: RegExp; message: string };
  /** The choices of a `select`. */
  options?: SheetOption[];
}

/** What the fields hold, by field name; every value is text, as in a form. */
export type SheetValues = Record<string, string>;

/** The message under each field in error, by field name; a field without a message is valid. */
export type SheetErrors = Record<string, string>;

/** How the user came to the sheet: a new row, an existing one, or a copy of one (prefilled, with no identity). */
export type SheetMode = 'add' | 'edit' | 'duplicate';

/** The sheet of a screen: its fields, its titles, and what saving does. */
export interface SheetConfig<T> {
  fields: SheetField[];
  /** Title of the dialog for each mode. */
  titles: Record<SheetMode, string>;
  /** The values of a row, to prefill the fields for « Modifier » and « Dupliquer ». */
  toValues: (_row: T) => SheetValues;
  /**
   * Saves the values; `editing` is the row being modified, or null for an addition and a duplication. A rejection keeps the
   * sheet open with the entry. A returned text (a token; any other result is ignored) is shown once, in the same dialog, and gone when it closes.
   */
  onSave: (_values: SheetValues, _editing: T | null) => Promise<unknown>;
  /** Replaces the declared fields by the screen's own form, in the same dialog (the rich sheet of an e-mail account). */
  renderSheet?: (_context: SheetRenderContext<T>) => ReactNode;
  /** Label of the read-only field that shows a returned text; « Résultat » when absent. */
  resultLabel?: string;
  /** Replaces the default view of a returned text; it must draw its own way to close (the second argument). */
  renderCreated?: (_result: string, _close: () => void) => ReactNode;
}

/** What the screen's own form receives from the dialog. */
export interface SheetRenderContext<T> {
  mode: SheetMode;
  row: T | null;
  values: SheetValues;
  onChange: (_name: string, _value: string) => void;
  errors: SheetErrors;
}
