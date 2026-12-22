import type { KeyboardEvent } from 'react';
import { useTileDrag, type TileDrag } from '../../../home/useTileDrag';
import type { Survey } from '../survey';
import type { GridActions } from './useGridActions';
import { dropOnPage, dropOnRow, stepDestination, type Destination } from './placement';

/** The id a page header answers to in the drag, so that a question can be dropped on a page (empty or not). */
export const PAGE_DROP_PREFIX: string = 'page:';

function arrowStep(_key: string): -1 | 0 | 1 {
  if (_key === 'ArrowUp') return -1;
  return _key === 'ArrowDown' ? 1 : 0;
}

/** What the rows and the headers of the grid need to be dragged and dropped, with the mouse or with Alt + arrows. */
export interface GridDrag {
  drag: TileDrag;
  onKeyDown: (_event: KeyboardEvent<HTMLElement>, _questionId: string) => void;
}

/** Wires the drag of the grid to the placement of a question: the drop target becomes a destination, the destination a write. */
export function useGridDrag(_survey: Survey, _place: GridActions['place']): GridDrag {
  const send = (_questionId: string, _to: Destination | null): void => {
    if (_to && _to.beforeQuestionId !== _questionId) void _place({ surveyId: _survey.id, questionId: _questionId, ..._to });
  };
  const drag: TileDrag = useTileDrag((_id: string, _target: string, _after: boolean): void => {
    send(_id, _target.startsWith(PAGE_DROP_PREFIX) ? dropOnPage(_survey, _target.slice(PAGE_DROP_PREFIX.length)) : dropOnRow(_survey, _target, _after));
  });
  const onKeyDown = (_event: KeyboardEvent<HTMLElement>, _questionId: string): void => {
    const step: -1 | 0 | 1 = arrowStep(_event.key);
    if (!_event.altKey || step === 0) return;
    _event.preventDefault();
    send(_questionId, stepDestination(_survey, _questionId, step));
  };
  return { drag, onKeyDown };
}
