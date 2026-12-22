import type { Survey } from '../survey';

export type GridQuestion = Survey['pages'][number]['questions'][number];
export type GridPage = Survey['pages'][number];

/** The window the grid has open, if any: one at a time, the page that holds the grid decides which. */
export type GridDialog =
  | { kind: 'question'; question: GridQuestion | null; pageId: string }
  | { kind: 'page'; page: GridPage | null; afterPageId: string | null }
  | { kind: 'survey' }
  | { kind: 'delete-question'; question: GridQuestion }
  | { kind: 'delete-survey' };
