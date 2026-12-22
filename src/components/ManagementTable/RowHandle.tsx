import type { JSX, KeyboardEvent } from 'react';
import { Icon } from '../Icon';
import type { HandleDragProps } from '../../home/useTileDrag';

interface RowHandleProps {
  label: string;
  drag: HandleDragProps;
  onKeyDown: (_event: KeyboardEvent<HTMLElement>) => void;
}

/** The handle of a row: pressed and dragged with the pointer, or moved with Alt + arrows once focused. */
export function RowHandle({ label, drag, onKeyDown }: RowHandleProps): JSX.Element {
  return (
    <button type="button" className="poignee-ligne" aria-label={label} title="Glisser pour déplacer (ou Alt + flèches)" {...drag} onKeyDown={onKeyDown}>
      <Icon name="grip" />
    </button>
  );
}
