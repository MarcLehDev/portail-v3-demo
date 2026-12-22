import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import type { Survey } from '../survey';
import { SurveyRefusedError } from '../survey';
import { placeQuestionErrors } from './questionFormErrors';
import { questionSchema, type QuestionValues } from './questionSchema';
import { useChangeQuestionPage } from './useChangeQuestionPage';
import { useSaveQuestion } from './useSaveQuestion';

interface UseQuestionFormArgs {
  surveyId: string;
  /** The question being edited, or null to add one. */
  questionId: string | null;
  /** What the form starts with (see emptyQuestionValues and toQuestionValues). */
  initial: QuestionValues;
  /** Called with the survey read again, once the question is saved. */
  onSaved: (_survey: Survey) => void;
}

/**
 * The question form: validated by the schema, saved at once, the server's refusals shown under the fields.
 * An edited question whose page changed is saved first, then moved: the survey handed over is the one read last.
 */
export function useQuestionForm(_args: UseQuestionFormArgs): {
  form: UseFormReturn<QuestionValues>;
  submit: () => Promise<void>;
  refusal: string | null;
} {
  const form: UseFormReturn<QuestionValues> = useForm<QuestionValues>({ resolver: zodResolver(questionSchema), defaultValues: _args.initial });
  const save = useSaveQuestion();
  const move = useChangeQuestionPage();
  const saveThenMove = async (_values: QuestionValues): Promise<Survey> => {
    move.reset();
    const saved: Survey = await save.mutateAsync({ surveyId: _args.surveyId, questionId: _args.questionId, values: _values });
    if (_args.questionId === null || _values.pageId === _args.initial.pageId) return saved;
    return move.mutateAsync({ surveyId: _args.surveyId, questionId: _args.questionId, pageId: _values.pageId });
  };
  const submit: () => Promise<void> = form.handleSubmit(async (_values: QuestionValues): Promise<void> => {
    try {
      _args.onSaved(await saveThenMove(_values));
    } catch (_error: unknown) {
      if (_error instanceof SurveyRefusedError) {
        for (const placed of placeQuestionErrors(_error.fieldErrors)) form.setError(placed.field, { message: placed.message });
      }
    }
  });
  return { form, submit, refusal: (save.error ?? move.error)?.message ?? null };
}