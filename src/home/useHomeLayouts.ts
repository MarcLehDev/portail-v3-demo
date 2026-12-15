import { mergeLayout } from './layout';
import { useStoredLayout, type DisplayClass, type StoredLayout } from './useStoredLayout';
import type { HomeWidget } from './widgetRegistry';

/** The two layouts, matched with the widgets the server lists now, and what changes them. */
export type HomeLayouts = {
  layouts: Record<DisplayClass, StoredLayout>;
  /** Applies `_update` to the layout of a class, stores it when it changed, and returns the result. */
  change: (_displayClass: DisplayClass, _update: (_layout: StoredLayout) => StoredLayout) => StoredLayout;
  /** Erases the stored layout of one class only (back to the server order). */
  reset: (_displayClass: DisplayClass) => void;
};

/** A layout per display class, each stored in the browser (ordre, colonnes and masquees, as the current portal does). */
export function useHomeLayouts(_widgets: HomeWidget[]): HomeLayouts {
  const [computer, saveComputer, resetComputer] = useStoredLayout('ordinateur');
  const [phone, savePhone, resetPhone] = useStoredLayout('mobile');
  const layouts: Record<DisplayClass, StoredLayout> = {
    ordinateur: mergeLayout(_widgets, computer),
    mobile: mergeLayout(_widgets, phone),
  };
  const save: Record<DisplayClass, (_next: StoredLayout) => void> = { ordinateur: saveComputer, mobile: savePhone };
  const clear: Record<DisplayClass, () => void> = { ordinateur: resetComputer, mobile: resetPhone };
  return {
    layouts,
    change: (_displayClass, _update) => {
      const next: StoredLayout = _update(layouts[_displayClass]);
      if (next !== layouts[_displayClass]) save[_displayClass](next);
      return next;
    },
    reset: (_displayClass) => clear[_displayClass](),
  };
}
