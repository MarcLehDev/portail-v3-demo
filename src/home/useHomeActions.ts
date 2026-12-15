import { useEffect, useRef } from 'react';
import { hideWidget, moveAmongVisible, placeNear, reorder, setColumns, showWidget } from './layout';
import type { HomeLayouts } from './useHomeLayouts';
import type { DisplayClass, StoredLayout } from './useStoredLayout';
import type { HomeWidget } from './widgetRegistry';

/** State of the editing mode, shared by the banner, the bars and the actions. */
export type EditState = { editing: boolean; displayClass: DisplayClass; announce: string };

/** What the editing mode can do; each action stores the layout and announces itself to screen readers. */
export type HomeActions = {
  move: (_id: string, _delta: number) => void;
  drop: (_id: string, _target: string, _after: boolean) => void;
  hide: (_id: string) => void;
  show: (_id: string) => void;
  width: (_widget: HomeWidget, _value: number) => void;
  reset: () => void;
};

type Focus = { id: string; control: string };

/** Gives the focus to a control of a tile's bar, to its « Afficher » button, or to the opposite arrow when the wanted one is disabled (end of the list). */
function focusControl(_focus: Focus): void {
  if (_focus.control === 'show') {
    document.querySelector<HTMLElement>(`[data-edit-show="${_focus.id}"]`)?.focus();
    return;
  }
  const bar: Element | null = document.querySelector(`[data-edit-bar="${_focus.id}"]`);
  const wanted: HTMLButtonElement | null | undefined = bar?.querySelector<HTMLButtonElement>(`[data-edit-control="${_focus.control}"]`);
  const other: HTMLButtonElement | null | undefined = bar?.querySelector<HTMLButtonElement>('[data-edit-control="back"]:not(:disabled), [data-edit-control="forward"]:not(:disabled)');
  (wanted && !wanted.disabled ? wanted : (other ?? wanted))?.focus();
}

/** The focus asked by an action is given after the next render, once the tile has moved in the page (a moved node loses it). */
function useFocusAfter(): (_id: string, _control: string) => void {
  const pending = useRef<Focus | null>(null);
  useEffect(() => {
    if (pending.current) focusControl(pending.current);
    pending.current = null;
  });
  return (_id: string, _control: string): void => {
    pending.current = { id: _id, control: _control };
  };
}

function positionMessage(_title: string, _layout: StoredLayout, _id: string): string {
  const visible: string[] = _layout.order.filter((id) => !_layout.hidden.includes(id));
  return `${_title} : position ${visible.indexOf(_id) + 1} sur ${visible.length}.`;
}

type Context = { widgets: HomeWidget[]; layouts: HomeLayouts; displayClass: DisplayClass; patch: (_changes: Partial<EditState>) => void; askFocus: (_id: string, _control: string) => void };

const titleOf = (_widgets: HomeWidget[], _id: string): string => _widgets.find((w) => w.id === _id)?.title ?? _id;

/** Position: move by a step or drop near another tile; announces the new position. */
function positionActions(_c: Context): Pick<HomeActions, 'move' | 'drop'> {
  const reorderWith = (_id: string, _order: (_l: StoredLayout) => string[]): void => {
    const next: StoredLayout = _c.layouts.change(_c.displayClass, (l) => reorder(l, _order(l)));
    _c.patch({ announce: positionMessage(titleOf(_c.widgets, _id), next, _id) });
  };
  return {
    move: (_id, _delta) => {
      _c.askFocus(_id, _delta < 0 ? 'back' : 'forward');
      reorderWith(_id, (l) => moveAmongVisible(l.order, l.hidden, _id, _delta));
    },
    drop: (_id, _target, _after) => reorderWith(_id, (l) => placeNear(l.order, _id, _target, _after)),
  };
}

/** Hide, show, width and reset; each announces itself. */
function appearanceActions(_c: Context): Pick<HomeActions, 'hide' | 'show' | 'width' | 'reset'> {
  const title = (_id: string): string => titleOf(_c.widgets, _id);
  return {
    hide: (_id) => {
      _c.layouts.change(_c.displayClass, (l) => hideWidget(l, _id));
      _c.askFocus(_id, 'show');
      _c.patch({ announce: `${title(_id)} est masqué : « Afficher ${title(_id)} » est dans le bandeau.` });
    },
    show: (_id) => {
      _c.layouts.change(_c.displayClass, (l) => showWidget(l, _id));
      _c.askFocus(_id, 'handle');
      _c.patch({ announce: `${title(_id)} est affiché.` });
    },
    width: (_widget, _value) => {
      const next: StoredLayout = _c.layouts.change(_c.displayClass, (l) => setColumns(l, _widget, _value));
      _c.patch({ announce: `${_widget.title} : ${next.columns[_widget.id]} colonnes sur 6.` });
    },
    reset: () => {
      _c.layouts.reset(_c.displayClass);
      _c.patch({ announce: `Disposition d’origine rétablie pour ${_c.displayClass === 'mobile' ? 'le mobile' : 'l’ordinateur'}.` });
    },
  };
}

/** The actions of the editing mode on the layout of the class being edited. */
export function useHomeActions(
  _widgets: HomeWidget[],
  _layouts: HomeLayouts,
  _state: EditState,
  _patch: (_changes: Partial<EditState>) => void,
): HomeActions {
  const askFocus = useFocusAfter();
  const context: Context = { widgets: _widgets, layouts: _layouts, displayClass: _state.displayClass, patch: _patch, askFocus };
  return { ...positionActions(context), ...appearanceActions(context) };
}
