import { resolveWidget, type WidgetComponent } from './widgetRegistry';

/** Finds the component of a tile from the id of its descriptor, or nothing when the front does not know it. */
export type WidgetResolver = (_id: string) => WidgetComponent | undefined;

let current: WidgetResolver = resolveWidget;

/** The resolver the home screen uses: the registry of production, unless the composition installed another one (public demo). */
export function currentWidgetResolver(): WidgetResolver {
  return current;
}

/** Chosen once, at composition, before the first render: the home screen never knows which registry it reads. */
export function installWidgetResolver(_resolver: WidgetResolver): void {
  current = _resolver;
}
