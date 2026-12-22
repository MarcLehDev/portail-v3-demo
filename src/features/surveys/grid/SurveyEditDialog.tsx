import { zodResolver } from '@hookform/resolvers/zod';
import type { JSX, SyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from '../../../components/SheetDialog/SheetFrame';
import { HeaderFields } from '../create/SurveyCreateDialog';
import { surveyHeaderSchema, type SurveyHeaderValues } from '../create/surveyHeaderSchema';
import type { Survey } from '../survey';
import type { GridActions } from './useGridActions';
import { useDialogRun, type DialogRun } from './useDialogRun';

function toHeaderValues(_from: Survey): SurveyHeaderValues {
  return { title: _from.title, description: _from.description ?? '', startDate: _from.startDate, endDate: _from.endDate, active: _from.active, showGdpr: _from.showGdpr };
}

/** « Modifier le sondage »: the header of the survey in a window, validated by the schema, saved at once. */
export function SurveyEditDialog({ survey, actions, onClose }: { survey: Survey; actions: GridActions; onClose: () => void }): JSX.Element {
  const frame = useSheetFrame();
  const sending: DialogRun = useDialogRun(frame);
  const form: UseFormReturn<SurveyHeaderValues> = useForm<SurveyHeaderValues>({ resolver: zodResolver(surveyHeaderSchema), defaultValues: toHeaderValues(survey) });
  const submit: () => Promise<void> = form.handleSubmit((_values: SurveyHeaderValues): Promise<void> => sending.run(() => actions.saveSurvey({ surveyId: survey.id, values: _values })));
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    void submit();
  };
  return (
    <div className="gestion">
      <SheetFrame {...frame} title="Modifier le sondage" onClose={onClose} onSubmit={onSubmit}>
        <SheetFrameBody refusal={sending.refusal}><HeaderFields form={form} id={frame.id} /></SheetFrameBody>
        <SheetFrameFooter submitLabel="Enregistrer" pending={sending.pending || form.formState.isSubmitting} onCancel={frame.close} />
      </SheetFrame>
    </div>
  );
}
