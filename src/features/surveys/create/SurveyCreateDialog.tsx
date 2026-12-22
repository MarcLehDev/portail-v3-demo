import type { SyntheticEvent, JSX } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from '../../../components/SheetDialog/SheetFrame';
import { Field, describeField } from '../FormField';
import type { SurveyHeaderValues } from './surveyHeaderSchema';
import { useSurveyForm } from './useSurveyForm';

const HELP: string = "Créez d'abord le sondage : vous ajouterez ensuite ses pages et ses questions dans la grille.";

export function HeaderFields({ form, id }: { form: UseFormReturn<SurveyHeaderValues>; id: string }): JSX.Element {
  const { register, formState: { errors } } = form;
  return (
    <div className="grille-champs">
      <Field id={`${id}-title`} label="Titre" required error={errors.title?.message}>
        <input id={`${id}-title`} className="champ-pleine" type="text" {...register('title')} {...describeField(`${id}-title`, errors.title?.message)} />
      </Field>
      <Field id={`${id}-description`} label="Description" error={errors.description?.message}>
        <textarea id={`${id}-description`} rows={3} {...register('description')} />
      </Field>
      <div className="champs-dates">
        <Field id={`${id}-start`} label="Début" required error={errors.startDate?.message}>
          <input id={`${id}-start`} type="date" {...register('startDate')} {...describeField(`${id}-start`, errors.startDate?.message)} />
        </Field>
        <Field id={`${id}-end`} label="Fin (incluse)" required error={errors.endDate?.message}>
          <input id={`${id}-end`} type="date" {...register('endDate')} {...describeField(`${id}-end`, errors.endDate?.message)} />
        </Field>
      </div>
      <label><input type="checkbox" {...register('active')} /> Actif (visible pendant ses dates)</label>
      <label><input type="checkbox" {...register('showGdpr')} /> Afficher l'information RGPD</label>
    </div>
  );
}

interface SurveyCreateDialogProps {
  /** Called once the dialog is closed, whoever closed it (Annuler, Escape, a created survey). */
  onClose: () => void;
  /** Called with the id of the created survey, to open its grid. */
  onCreated: (_surveyId: string) => void;
}

/** « Nouveau sondage »: a native <dialog> opened with showModal(), validated by the schema, the server's refusals shown under the fields. */
export function SurveyCreateDialog({ onClose, onCreated }: SurveyCreateDialogProps): JSX.Element {
  const frame = useSheetFrame();
  const { form, submit, refusal } = useSurveyForm(onCreated);
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    void submit();
  };
  return (
    <div className="gestion">
      <SheetFrame {...frame} title="Créer un sondage" onClose={onClose} onSubmit={onSubmit}>
        <SheetFrameBody refusal={refusal}>
          <p className="note">{HELP}</p>
          <HeaderFields form={form} id={frame.id} />
        </SheetFrameBody>
        <SheetFrameFooter submitLabel="Créer le sondage" pending={form.formState.isSubmitting} onCancel={frame.close} />
      </SheetFrame>
    </div>
  );
}