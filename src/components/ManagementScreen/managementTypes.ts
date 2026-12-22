import type { ReorderCapability } from '../ManagementTable/useReorder';

/** An action of a row that the screen adds to the standard ones (« Tester l'accès »): a word, and what a click does with the row. */
export interface RowAction<T> {
  id: string;
  label: string;
  onClick: (_row: T) => void;
}

/** The deletion of a row. The screen gives the word, the consequence to read before confirming, and what deleting does. */
export interface DeleteCapability<T> {
  /** Word of the button; « Supprimer » when absent. */
  label?: string;
  /** Accessible name of the button of a row; the label followed by the name of the row when absent. */
  ariaLabel?: (_row: T) => string;
  /** Sentence shown in the confirmation. */
  consequence: string;
  /** True for the rows that ask first; the others are deleted at the first click. Nothing asks when absent. */
  confirmWhen?: (_row: T) => boolean;
  onDelete: (_row: T) => void;
}

/** What the actions of a row can call; the screen has resolved every `true` of its capabilities into a function. */
export interface RowCapabilities<T> {
  edit?: (_row: T) => void;
  duplicate?: (_row: T) => void;
  delete?: DeleteCapability<T>;
}

/**
 * What a screen can do with its rows; a capability that is absent draws no button and can never be called. `true` (or an
 * `add` without `onAdd`) opens the sheet of the screen, which then must have one; a function replaces that.
 */
export interface ManagementCapabilities<T> {
  /** Button of the header of the screen. */
  add?: { label?: string; onAdd?: () => void };
  edit?: true | ((_row: T) => void);
  duplicate?: true | ((_row: T) => void);
  delete?: DeleteCapability<T>;
  /** Draws a handle on each row to reorder them; the screen saves the order it receives (a rejection puts the rows back). */
  reorder?: ReorderCapability;
}

/** What the screen decides row by row. */
export interface RowRules<T> {
  /** True for a row that cannot be deleted (a default category). */
  protected?: (_row: T) => boolean;
  /** True for a row that has no action at all (an account managed elsewhere). */
  readOnly?: (_row: T) => boolean;
  extraActions?: (_row: T) => RowAction<T>[];
}
