import type { JSX, SyntheticEvent } from 'react';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from '../../../components/SheetDialog/SheetFrame';
import type { Survey } from '../survey';
import type { SurveyQuestion } from './eligibleSources';
import { emptyQuestionValues, toQuestionValues } from './questionFormValues';
import { QuestionFields } from './QuestionFields';
import { useQuestionForm } from './useQuestionForm';

interface QuestionDialogProps {
  survey: Survey;
  /** The question to edit, or null to add one at the end of `pageId`. */
  question: SurveyQuestion | null;
  /** The page a new question is added to (ignored when editing). */
  pageId: string;
  /** Called once the dialog is closed, whoever closed it (Annuler, Escape, a saved question). */
  onClose: () => void;
  /** Called with the survey read again, once the question is saved. */
  onSaved: (_survey: Survey) => void;
}

function titleOf(_question: SurveyQuestion | null): string {
  return _question ? `Modifier la question Q${_question.number}` : 'Ajouter une question';
}

/** « Ajouter / Modifier une question »: a native <dialog> opened with showModal(), validated by the schema, the server's refusals shown under the fields. */
export function QuestionDialog({ survey, question, pageId, onClose, onSaved }: QuestionDialogProps): JSX.Element {
  const frame = useSheetFrame();
  const { form, submit, refusal } = useQuestionForm({
    surveyId: survey.id,
    questionId: question?.id ?? null,
    initial: question ? toQuestionValues(question) : emptyQuestionValues(pageId),
    onSaved: (_saved: Survey): void => {
      onSaved(_saved);
      frame.close();
    },
  });
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    void submit();
  };
  return (
    <div className="gestion">
      <SheetFrame {...frame} title={titleOf(question)} onClose={onClose} onSubmit={onSubmit}>
        <SheetFrameBody refusal={refusal}>
          <QuestionFields form={form} id={frame.id} survey={survey} question={question} />
        </SheetFrameBody>
        <SheetFrameFooter submitLabel="Enregistrer" pending={form.formState.isSubmitting} onCancel={frame.close} />
      </SheetFrame>
    </div>
  );
}