import { useState } from 'react';
import { changeQuestionPage, type ChangeQuestionPageRequest } from '../question/changeQuestionPage';
import type { Survey } from '../survey';
import { toFailureStatus, toSavedStatus, type GridStatus } from './gridStatus';
import { deletePage, insertPage, movePage, renamePage } from './pageActions';
import { deleteQuestion, placeQuestion, setQuestionRequired } from './questionActions';
import { updateSurvey } from './surveyActions';
import { useSurveyWrite } from '../useSurveyWrite';

type Action<T> = (_request: T) => Promise<GridStatus>;

/** What the grid can do, each action resolving with the status it also puts under the toolbar. */
export interface GridActions {
  status: GridStatus | null;
  /** Puts a status under the toolbar: for what a window did by itself (a question saved). */
  report: (_status: GridStatus) => void;
  setRequired: Action<Parameters<typeof setQuestionRequired>[0]>;
  removeQuestion: Action<Parameters<typeof deleteQuestion>[0]>;
  place: Action<Parameters<typeof placeQuestion>[0]>;
  changePage: Action<ChangeQuestionPageRequest>;
  addPage: Action<Parameters<typeof insertPage>[0]>;
  renamePage: Action<Parameters<typeof renamePage>[0]>;
  removePage: Action<Parameters<typeof deletePage>[0]>;
  movePage: Action<Parameters<typeof movePage>[0]>;
  saveSurvey: Action<Parameters<typeof updateSurvey>[0]>;
}

/** One write of the grid: the survey read again goes to the cache (useSurveyWrite), the outcome becomes a status. */
function useAction<T>(_write: (_request: T) => Promise<Survey>, _label: string, _report: (_status: GridStatus) => void): Action<T> {
  const mutation = useSurveyWrite(_write);
  return async (_request: T): Promise<GridStatus> => {
    const status: GridStatus = await mutation.mutateAsync(_request).then((): GridStatus => toSavedStatus(_label, new Date()), toFailureStatus);
    _report(status);
    return status;
  };
}

/** The writes of the grid and the line that tells how the last one went; a refusal leaves the grid and the typed input as they are. */
export function useGridActions(): GridActions {
  const [status, setStatus] = useState<GridStatus | null>(null);
  return {
    status,
    report: setStatus,
    setRequired: useAction(setQuestionRequired, 'Question modifiée', setStatus),
    removeQuestion: useAction(deleteQuestion, 'Question supprimée', setStatus),
    place: useAction(placeQuestion, 'Question déplacée', setStatus),
    changePage: useAction(changeQuestionPage, 'Question déplacée de page', setStatus),
    addPage: useAction(insertPage, 'Page ajoutée', setStatus),
    renamePage: useAction(renamePage, 'Page renommée', setStatus),
    removePage: useAction(deletePage, 'Page supprimée', setStatus),
    movePage: useAction(movePage, 'Page déplacée', setStatus),
    saveSurvey: useAction(updateSurvey, 'Sondage modifié', setStatus),
  };
}
