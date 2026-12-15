import type { ComponentType } from 'react';
import type { components } from '../api/schema';

/** Descripteur d'une tuile tel que le renvoie GET /api/v1/home/widgets. */
export type HomeWidget = components['schemas']['HomeWidget'];

/** Contenu d'une tuile : un composant sans propriété, qui charge lui-même ses données. */
export type WidgetComponent = ComponentType;

// Aucun module n'enregistre encore de widget 
const REGISTRY: ReadonlyMap<string, WidgetComponent> = new Map<string, WidgetComponent>([
  // Aucun module n'enregistre encore de widget. Exemple, quand un module en fournira un :
  // ['mails.recents', lazy(() => import('../mails/RecentMailsWidget'))],
]);

/** Composant enregistré pour cet identifiant, ou `undefined` si le front ne le connaît pas. */
export function resolveWidget(id: string): WidgetComponent | undefined {
  return REGISTRY.get(id);
}
