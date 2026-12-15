import { useState, type JSX, type KeyboardEvent } from 'react';
import { Icon } from '../components/Icon';
import { COLUMNS_MAX } from './layout';
import type { HandleDragProps } from './useTileDrag';
import type { HomeWidget } from './widgetRegistry';

export type EditBarProps = {
  widget: HomeWidget;
  position: number;
  total: number;
  columns: number;
  phone: boolean;
  handle: HandleDragProps;
  onMove: (_delta: number) => void;
  onColumns: (_value: number) => void;
  onHide: () => void;
};

function arrowDelta(_key: string): number {
  if (_key === 'ArrowLeft' || _key === 'ArrowUp') return -1;
  return _key === 'ArrowRight' || _key === 'ArrowDown' ? 1 : 0;
}

function moveWithKeys(_event: KeyboardEvent<HTMLButtonElement>, _onMove: (_delta: number) => void): void {
  const delta: number = arrowDelta(_event.key);
  if (!_event.altKey || delta === 0) return;
  _event.preventDefault();
  _onMove(delta);
}

function Position({ widget, position, total, handle, onMove }: Pick<EditBarProps, 'widget' | 'position' | 'total' | 'handle' | 'onMove'>): JSX.Element {
  return (
    <div className="edit-group">
      <span>Position</span>
      <button type="button" className="edit-handle" data-edit-control="handle" {...handle} onKeyDown={(e) => moveWithKeys(e, onMove)}
        aria-label={`Déplacer ${widget.title} : glisser, ou Alt et flèches`} title="Glisser pour déplacer (ou Alt + flèches)"><Icon name="grip" /></button>
      <button type="button" data-edit-control="back" disabled={position === 1} aria-label={`Reculer ${widget.title}`} onClick={() => onMove(-1)}><Icon name="arrow-left" /></button>
      <button type="button" data-edit-control="forward" disabled={position === total} aria-label={`Avancer ${widget.title}`} onClick={() => onMove(1)}><Icon name="arrow-right" /></button>
    </div>
  );
}

/** Width slider: while it moves only the shown value changes; the tile is resized on release, at the end of an arrow key, or on blur. */
function Width({ widget, columns, phone, onColumns }: Pick<EditBarProps, 'widget' | 'columns' | 'phone' | 'onColumns'>): JSX.Element {
  const [draft, setDraft] = useState<number | null>(null);
  if (phone) return <div className="edit-group"><span>Largeur</span><span className="edit-note">pleine (une colonne)</span></div>;
  const value: number = draft ?? columns;
  const commit = (): void => {
    if (draft !== null && draft !== columns) onColumns(draft);
    setDraft(null);
  };
  return (
    <div className="edit-group">
      <label htmlFor={`edit-width-${widget.id}`}>Largeur</label>
      <input id={`edit-width-${widget.id}`} type="range" min={widget.minColumns} max={COLUMNS_MAX} step={1} value={value}
        aria-valuetext={`${value} colonnes sur ${COLUMNS_MAX}`} onChange={(e) => setDraft(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit} />
      <output htmlFor={`edit-width-${widget.id}`}>{`${value}/${COLUMNS_MAX}`}</output>
    </div>
  );
}

/** Edit bar of a tile: position (handle, back, forward), width from the widget's minimum to six (none on the phone), hide. */
export function EditBar(props: EditBarProps): JSX.Element {
  const { widget, position, total, handle, onMove, columns, phone, onColumns, onHide } = props;
  return (
    <div className="edit-bar" role="group" aria-label={`Disposition de ${widget.title}`} data-edit-bar={widget.id}>
      <Position widget={widget} position={position} total={total} handle={handle} onMove={onMove} />
      <Width widget={widget} columns={columns} phone={phone} onColumns={onColumns} />
      <button type="button" data-edit-control="hide" aria-label={`Masquer ${widget.title}`} onClick={onHide}>Masquer</button>
    </div>
  );
}
