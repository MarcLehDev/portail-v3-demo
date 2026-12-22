import type { ComponentType } from 'react';
import type { components } from '../api/schema';
import { SurveysWidget } from '../features/surveys/inprogress/SurveysWidget';

/** Descripteur d'une tuile tel que le renvoie GET /api/v1/home/widgets. */
export type HomeWidget = components['schemas']['HomeWidget'];

/** Contenu d'une tuile : un composant sans propriété, qui charge lui-même ses données. */
export type WidgetComponent = ComponentType;

// Un module enregistre son widget ici : identifiant du descripteur serveur -> composant.
const REGISTRY: ReadonlyMap<string, WidgetComponent> = new Map<string, WidgetComponent>([
  ['sondages', SurveysWidget],
]);

/** Composant enregistré pour cet identifiant, ou `undefined` si le front ne le connaît pas. */
export function resolveWidget(id: string): WidgetComponent | undefined {
  return REGISTRY.get(id);
}
