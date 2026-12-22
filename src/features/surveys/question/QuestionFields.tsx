import type { JSX } from 'react';
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form';
import type { Survey } from '../survey';
import { eligibleSources, type SurveyQuestion } from './eligibleSources';
import { Field, describeField } from '../FormField';
import { withMinOptionFields } from './optionFields';
import { QuestionConditionsField } from './QuestionConditionsField';
import { firstConditionError } from './questionFormErrors';
import { QuestionOptionsField } from './QuestionOptionsField';
import type { QuestionValues } from './questionSchema';

const TYPES: { value: QuestionValues['type']; label: string }[] = [
  { value: 'free-text', label: 'Texte libre' },
  { value: 'scale', label: 'Échelle (1-5)' },
  { value: 'closed-choice', label: 'Choix fermé' },
];

interface BlockProps {
  form: UseFormReturn<QuestionValues>;
  id: string;
  survey: Survey;
  /** The question being edited, or null for an addition. */
  question: SurveyQuestion | null;
}

function TextFields({ form, id }: BlockProps): JSX.Element {
  const { register, formState: { errors } } = form;
  return (
    <>
      <Field id={`${id}-text`} label="Libellé" required error={errors.text?.message}>
        <input id={`${id}-text`} className="champ-pleine" type="text" {...register('text')} {...describeField(`${id}-text`, errors.text?.message)} />
      </Field>
      <Field id={`${id}-help`} label="Message d'aide" error={errors.help?.message}>
        <textarea id={`${id}-help`} rows={2} {...register('help')} />
      </Field>
    </>
  );
}

/** The type of a question is locked once the survey has responses; a question being added is never locked. */
function isTypeLocked(_survey: Survey, _question: SurveyQuestion | null): boolean {
  return _survey.typeLocked && _question !== null;
}

/** The type of the question: locked once the survey has responses (a disabled field is not registered, or its value would be lost). */
function TypeField({ form, id, survey, question }: BlockProps): JSX.Element {
  const type: QuestionValues['type'] = useWatch({ control: form.control, name: 'type' });
  const options: JSX.Element[] = TYPES.map((_type) => <option key={_type.value} value={_type.value}>{_type.label}</option>);
  const locked: boolean = isTypeLocked(survey, question);
  return (
    <Field id={`${id}-type`} label="Type" error={form.formState.errors.type?.message}>
      {locked ? <select id={`${id}-type`} value={type} disabled>{options}</select> : <select id={`${id}-type`} {...form.register('type')}>{options}</select>}
    </Field>
  );
}

/** The page of the question: chosen when adding; when editing, a changed page moves the question after it is saved. */
function PageField({ form, id, survey }: BlockProps): JSX.Element {
  const options: JSX.Element[] = survey.pages.map((_page) => <option key={_page.id} value={_page.id}>{`${_page.rank} · ${_page.title}`}</option>);
  return (
    <Field id={`${id}-page`} label="Page" error={form.formState.errors.pageId?.message}>
      <select id={`${id}-page`} {...form.register('pageId')}>{options}</select>
    </Field>
  );
}

function OptionsBlock({ form, id }: BlockProps): JSX.Element | null {
  const type: QuestionValues['type'] = useWatch({ control: form.control, name: 'type' });
  if (type !== 'closed-choice') return null;
  return (
    <Controller control={form.control} name="options" render={({ field, fieldState }): JSX.Element => (
      <QuestionOptionsField id={`${id}-options`} options={withMinOptionFields(field.value)} onChange={field.onChange} error={fieldState.error?.message} />
    )} />
  );
}

function ConditionsBlock({ form, id, survey, question }: BlockProps): JSX.Element {
  const pageId: string = useWatch({ control: form.control, name: 'pageId' });
  const sources: SurveyQuestion[] = eligibleSources(survey, question?.id ?? null, pageId);
  return (
    <Controller control={form.control} name="conditions" render={({ field, formState }): JSX.Element => (
      <QuestionConditionsField id={`${id}-conditions`} rows={field.value} sources={sources} onChange={field.onChange} error={firstConditionError(formState.errors.conditions)} />
    )} />
  );
}

/** Everything the question form asks for: text, help, type, page, required, then the options of a closed choice and the dependencies. */
export function QuestionFields(_props: BlockProps): JSX.Element {
  return (
    <div className="grille-champs">
      <TextFields {..._props} />
      <div className="champs-lies">
        <TypeField {..._props} />
        <PageField {..._props} />
        <label><input type="checkbox" {..._props.form.register('required')} /> Requise</label>
      </div>
      {isTypeLocked(_props.survey, _props.question) ? <p className="note">Verrouillé : le sondage a déjà des réponses.</p> : null}
      <OptionsBlock {..._props} />
      <ConditionsBlock {..._props} />
    </div>
  );
}