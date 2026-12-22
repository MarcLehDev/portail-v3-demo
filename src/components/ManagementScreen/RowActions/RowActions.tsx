import type { JSX } from 'react';
import { DeleteConfirmation } from './DeleteConfirmation';
import type { DeleteCapability, RowCapabilities, RowRules } from '../managementTypes';

export interface RowActionsProps<T> {
  row: T;
  rowKey: (_row: T) => string;
  /** Name of the row for assistive technology, appended to the word of each button (« Couper Firefox sur Linux »). */
  rowLabel?: (_row: T) => string;
  capabilities: RowCapabilities<T>;
  rules?: RowRules<T>;
  /** Key of the row that is asked to confirm its deletion, if any. */
  askingKey: string | null;
  pending: boolean;
  onAsk: (_key: string | null) => void;
}

interface ActionButtonProps {
  label: string;
  ariaLabel: string | undefined;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function ActionButton({ label, ariaLabel, danger, disabled, onClick }: ActionButtonProps): JSX.Element {
  return (
    <button type="button" className={danger ? 'lien-action danger' : 'lien-action'} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {label}
    </button>
  );
}

function named<T>(_label: string, _row: T, _rowLabel: ((_r: T) => string) | undefined): string | undefined {
  return _rowLabel ? `${_label} ${_rowLabel(_row)}` : undefined;
}

function DeleteButton<T>({ props, capability }: { props: RowActionsProps<T>; capability: DeleteCapability<T> }): JSX.Element {
  const { row, rowKey, rowLabel, pending, onAsk } = props;
  const label: string = capability.label ?? 'Supprimer';
  const click = (): void => (capability.confirmWhen?.(row) ? onAsk(rowKey(row)) : capability.onDelete(row));
  const ariaLabel: string | undefined = capability.ariaLabel ? capability.ariaLabel(row) : named(label, row, rowLabel);
  return <ActionButton label={label} ariaLabel={ariaLabel} danger disabled={pending} onClick={click} />;
}

function StandardButtons<T>({ props }: { props: RowActionsProps<T> }): JSX.Element {
  const { row, rowLabel, capabilities, rules } = props;
  const { edit, duplicate } = capabilities;
  const canDelete: boolean = capabilities.delete !== undefined && !rules?.protected?.(row);
  return (
    <>
      {rules?.extraActions?.(row).map((_a) => <ActionButton key={_a.id} label={_a.label} ariaLabel={named(_a.label, row, rowLabel)} onClick={(): void => _a.onClick(row)} />)}
      {edit ? <ActionButton label="Modifier" ariaLabel={named('Modifier', row, rowLabel)} onClick={(): void => edit(row)} /> : null}
      {duplicate ? <ActionButton label="Dupliquer" ariaLabel={named('Dupliquer', row, rowLabel)} onClick={(): void => duplicate(row)} /> : null}
      {canDelete && capabilities.delete ? <DeleteButton props={props} capability={capabilities.delete} /> : null}
      {capabilities.delete && !canDelete ? <span className="protegee">Protégée</span> : null}
    </>
  );
}

/**
 * The actions of one row, as its screen declared them: the extra ones, « Modifier », « Dupliquer » and the deletion, each
 * only if its capability is enabled and the rules of the row allow it. A read-only row has none. While the row is the one
 * asked to confirm, its buttons give way to the confirmation.
 */
export function RowActions<T>(props: RowActionsProps<T>): JSX.Element | null {
  const { row, rowKey, capabilities, rules, askingKey, pending, onAsk } = props;
  if (rules?.readOnly?.(row)) return null;
  if (askingKey === rowKey(row) && capabilities.delete) {
    const { consequence, onDelete } = capabilities.delete;
    return <DeleteConfirmation message={consequence} pending={pending} onConfirm={(): void => onDelete(row)} onCancel={(): void => onAsk(null)} />;
  }
  return <StandardButtons props={props} />;
}
