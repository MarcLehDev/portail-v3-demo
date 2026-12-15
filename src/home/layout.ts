import type { StoredLayout } from './useStoredLayout';
import type { HomeWidget } from './widgetRegistry';

/** Widest a tile can be: the home grid has six columns. */
export const COLUMNS_MAX: number = 6;

/** Brings a width between the widget minimum and six columns, as a whole number. */
export function clampColumns(_value: number, _minimum: number): number {
  return Math.min(COLUMNS_MAX, Math.max(_minimum, Math.round(_value)));
}

const isUsableNumber = (_value: unknown): _value is number => typeof _value === 'number' && Number.isFinite(_value);

/**
 * Matches the stored layout with the widgets the server lists now: an unknown widget disappears from it, a new one comes last at its
 * default width, an invalid or too narrow width is brought back into bounds. With nothing stored, hidden-by-default tiles are hidden.
 */
export function mergeLayout(_widgets: HomeWidget[], _stored: StoredLayout | null): StoredLayout {
  const known: Set<string> = new Set(_widgets.map((w) => w.id));
  const kept: string[] = (_stored?.order ?? []).filter((id, i, all) => known.has(id) && all.indexOf(id) === i);
  const order: string[] = [...kept, ..._widgets.map((w) => w.id).filter((id) => !kept.includes(id))];
  const columns: Record<string, number> = Object.fromEntries(_widgets.map((w) => [w.id, storedColumns(w, _stored)]));
  const hidden: string[] = _stored
    ? _stored.hidden.filter((id) => known.has(id))
    : _widgets.filter((w) => w.hiddenByDefault).map((w) => w.id);
  return { order, columns, hidden };
}

function storedColumns(_widget: HomeWidget, _stored: StoredLayout | null): number {
  const value: unknown = _stored?.columns[_widget.id];
  return isUsableNumber(value) ? clampColumns(value, _widget.minColumns) : _widget.defaultColumns;
}

/** Moves a tile by `_delta` places among the visible ones: hidden tiles keep their slot and are skipped. Same list at either end. */
export function moveAmongVisible(_order: string[], _hidden: string[], _id: string, _delta: number): string[] {
  const visible: string[] = _order.filter((id) => !_hidden.includes(id));
  const from: number = visible.indexOf(_id);
  const to: number = Math.min(Math.max(from + _delta, 0), visible.length - 1);
  if (from < 0 || to === from) return _order;
  const moved: string[] = visible.filter((id) => id !== _id);
  moved.splice(to, 0, _id);
  let next: number = 0;
  return _order.map((id) => (_hidden.includes(id) ? id : (moved[next++] as string)));
}

/** Drag and drop: places `_id` just before `_target` (just after when `_after`); same list for a drop on itself, an unknown id or no change. */
export function placeNear(_order: string[], _id: string, _target: string, _after: boolean): string[] {
  if (_id === _target || !_order.includes(_id) || !_order.includes(_target)) return _order;
  const rest: string[] = _order.filter((id) => id !== _id);
  rest.splice(rest.indexOf(_target) + (_after ? 1 : 0), 0, _id);
  return rest.join() === _order.join() ? _order : rest;
}

/** Hides a tile; it stays in the order, so showing it again puts it back in its place. */
export function hideWidget(_layout: StoredLayout, _id: string): StoredLayout {
  return _layout.hidden.includes(_id) ? _layout : { ..._layout, hidden: [..._layout.hidden, _id] };
}

/** Shows a hidden tile again. */
export function showWidget(_layout: StoredLayout, _id: string): StoredLayout {
  return _layout.hidden.includes(_id) ? { ..._layout, hidden: _layout.hidden.filter((id) => id !== _id) } : _layout;
}

/** Sets the width of one tile, bounded between its minimum and six columns. */
export function setColumns(_layout: StoredLayout, _widget: HomeWidget, _value: number): StoredLayout {
  return { ..._layout, columns: { ..._layout.columns, [_widget.id]: clampColumns(_value, _widget.minColumns) } };
}

/** Before or after: below the middle for a tile taking the whole row, right of the middle for tiles side by side. */
export function isAfterMiddle(
  _rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  _x: number,
  _y: number,
  _fullWidth: boolean,
): boolean {
  return _fullWidth ? _y > _rect.top + _rect.height / 2 : _x > _rect.left + _rect.width / 2;
}

/** The layout with a new order; the same layout when the order did not change. */
export function reorder(_layout: StoredLayout, _order: string[]): StoredLayout {
  return _order === _layout.order ? _layout : { ..._layout, order: _order };
}
