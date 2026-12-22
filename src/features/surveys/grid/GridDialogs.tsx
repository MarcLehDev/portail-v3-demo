import type { JSX } from 'react';
import { QuestionDialog } from '../question/QuestionDialog';
import type { Survey } from '../survey';
import { ConfirmDialog } from './ConfirmDialog';
import type { GridDialog } from './gridDialog';
import { toSavedStatus } from './gridStatus';
import { PageDialog } from './PageDialog';
import { SurveyEditDialog } from './SurveyEditDialog';
import type { GridActions } from './useGridActions';
import { useDeleteSurvey } from './useDeleteSurvey';

interface GridDialogsProps {
  survey: Survey;
  dialog: GridDialog | null;
  actions: GridActions;
  onClose: () => void;
}

function ConfirmSurveyDelete({ survey, onClose }: { survey: Survey; onClose: () => void }): JSX.Element {
  const remove = useDeleteSurvey(survey);
  return (
    <ConfirmDialog title="Supprimer le sondage" confirmLabel="Supprimer le sondage" onConfirm={remove} onClose={onClose}>
      {`Ce sondage sera supprimé définitivement, avec ses pages, ses questions et ses ${survey.responseCount} réponse(s).`}
    </ConfirmDialog>
  );
}

/** The window the grid has open, if any. Each one mounts when it opens, so it starts from the survey as it is then. */
export function GridDialogs({ survey, dialog, actions, onClose }: GridDialogsProps): JSX.Element | null {
  if (!dialog) return null;
  if (dialog.kind === 'question') {
    return <QuestionDialog survey={survey} question={dialog.question} pageId={dialog.pageId} onClose={onClose} onSaved={(): void => actions.report(toSavedStatus('Question enregistrée', new Date()))} />;
  }
  if (dialog.kind === 'page') return <PageDialog survey={survey} page={dialog.page} afterPageId={dialog.afterPageId} actions={actions} onClose={onClose} />;
  if (dialog.kind === 'survey') return <SurveyEditDialog survey={survey} actions={actions} onClose={onClose} />;
  if (dialog.kind === 'delete-survey') return <ConfirmSurveyDelete survey={survey} onClose={onClose} />;
  const question = dialog.question;
  return (
    <ConfirmDialog title={`Supprimer Q${question.number}`} confirmLabel="Supprimer la question" onClose={onClose}
      onConfirm={(): ReturnType<GridActions['removeQuestion']> => actions.removeQuestion({ surveyId: survey.id, questionId: question.id })}>
      {`Supprimer cette question efface aussi ses réponses (${survey.responseCount} réponse(s) dans le sondage).`}
    </ConfirmDialog>
  );
}
