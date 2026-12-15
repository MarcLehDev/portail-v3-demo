import type { HomeWidget } from './widgetRegistry';
import type { StoredLayout } from './useStoredLayout';
import {
  clampColumns,
  isAfterMiddle,
  mergeLayout,
  moveAmongVisible,
  placeNear,
  setColumns,
  showWidget,
  hideWidget,
  reorder,
} from './layout';

function widget(_id: string, _columns: number = 3, _min: number = 1, _hidden: boolean = false): HomeWidget {
  return { id: _id, title: _id, listTitle: _id, defaultColumns: _columns, minColumns: _min, hiddenByDefault: _hidden };
}

const WIDGETS: HomeWidget[] = [widget('a', 6, 3), widget('b', 4, 3), widget('c', 2, 2, true)];

describe('clampColumns', () => {
  it('keeps a width between the widget minimum and six columns, rounded', () => {
    expect(clampColumns(1, 3)).toBe(3);
    expect(clampColumns(9, 3)).toBe(6);
    expect(clampColumns(4.6, 3)).toBe(5);
  });
});

describe('mergeLayout', () => {
  it('gives the server order, default widths and default hidden tiles when nothing is stored', () => {
    expect(mergeLayout(WIDGETS, null)).toEqual({ order: ['a', 'b', 'c'], columns: { a: 6, b: 4, c: 2 }, hidden: ['c'] });
  });

  it('drops an unknown widget, appends a new one and keeps the stored order', () => {
    const stored: StoredLayout = { order: ['b', 'zzz', 'a'], columns: { b: 5, a: 6 }, hidden: [] };
    const merged: StoredLayout = mergeLayout(WIDGETS, stored);
    expect(merged.order).toEqual(['b', 'a', 'c']);
    expect(merged.columns).toEqual({ a: 6, b: 5, c: 2 });
  });

  it('ignores a repeated identifier and brings an invalid or too narrow width back into bounds', () => {
    const stored: StoredLayout = { order: ['a', 'a', 'b'], columns: { a: Number.NaN, b: 1 }, hidden: [] };
    const merged: StoredLayout = mergeLayout(WIDGETS, stored);
    expect(merged.order).toEqual(['a', 'b', 'c']);
    expect(merged.columns).toEqual({ a: 6, b: 3, c: 2 });
  });

  it('keeps the stored hidden tiles, even when empty, and drops unknown ones', () => {
    expect(mergeLayout(WIDGETS, { order: [], columns: {}, hidden: [] }).hidden).toEqual([]);
    expect(mergeLayout(WIDGETS, { order: [], columns: {}, hidden: ['b', 'zzz'] }).hidden).toEqual(['b']);
  });
});

describe('moveAmongVisible', () => {
  it('moves a tile by one place and skips hidden ones, which keep their slot', () => {
    expect(moveAmongVisible(['a', 'b', 'c', 'd'], ['b'], 'a', 1)).toEqual(['c', 'b', 'a', 'd']);
  });

  it('returns the same list at either end', () => {
    const order: string[] = ['a', 'b'];
    expect(moveAmongVisible(order, [], 'a', -1)).toBe(order);
    expect(moveAmongVisible(order, [], 'b', 1)).toBe(order);
  });
});

describe('placeNear', () => {
  it('places a tile just before or just after the target', () => {
    expect(placeNear(['a', 'b', 'c'], 'c', 'a', false)).toEqual(['c', 'a', 'b']);
    expect(placeNear(['a', 'b', 'c'], 'a', 'b', true)).toEqual(['b', 'a', 'c']);
  });

  it('keeps the order for a drop on itself, an unknown id or a place it already has', () => {
    const order: string[] = ['a', 'b', 'c'];
    expect(placeNear(order, 'a', 'a', true)).toBe(order);
    expect(placeNear(order, 'a', 'zzz', true)).toBe(order);
    expect(placeNear(order, 'a', 'b', false)).toBe(order);
  });
});

describe('hideWidget, showWidget and setColumns', () => {
  const layout: StoredLayout = { order: ['a', 'b'], columns: { a: 6, b: 4 }, hidden: [] };

  it('hides a tile without removing it from the order, and shows it again', () => {
    const hidden: StoredLayout = hideWidget(layout, 'a');
    expect(hidden).toEqual({ ...layout, hidden: ['a'] });
    expect(hideWidget(hidden, 'a')).toBe(hidden);
    expect(showWidget(hidden, 'a')).toEqual(layout);
    expect(showWidget(layout, 'a')).toBe(layout);
  });

  it('sets the width of one tile within its bounds', () => {
    expect(setColumns(layout, widget('b', 4, 3), 1).columns).toEqual({ a: 6, b: 3 });
    expect(setColumns(layout, widget('b', 4, 3), 5).columns).toEqual({ a: 6, b: 5 });
  });
});

describe('isAfterMiddle', () => {
  const rect: { left: number; top: number; width: number; height: number } = { left: 0, top: 0, width: 100, height: 40 };

  it('looks at the vertical middle for a tile that takes the whole row', () => {
    expect(isAfterMiddle(rect, 10, 30, true)).toBe(true);
    expect(isAfterMiddle(rect, 90, 10, true)).toBe(false);
  });

  it('looks at the horizontal middle for tiles side by side', () => {
    expect(isAfterMiddle(rect, 70, 5, false)).toBe(true);
    expect(isAfterMiddle(rect, 30, 35, false)).toBe(false);
  });
});

describe('reorder', () => {
  const layout: StoredLayout = { order: ['a', 'b'], columns: {}, hidden: ['b'] };

  it('puts a new order in the layout and keeps the rest', () => {
    expect(reorder(layout, ['b', 'a'])).toEqual({ order: ['b', 'a'], columns: {}, hidden: ['b'] });
  });

  it('returns the same layout when the order is the same list', () => {
    expect(reorder(layout, layout.order)).toBe(layout);
  });
});
