import type { JSX } from 'react';
import { addOptionField, canRemoveOptionField, removeOptionField, setOptionField } from './optionFields';

interface QuestionOptionsFieldProps {
  id: string;
  options: string[];
  onChange: (_options: string[]) => void;
  /** The message under the list: the schema's or the server's. */
  error: string | undefined;
}

/** The options of a closed choice: one field per option, a cross to remove it, « + Option » to add one. */
export function QuestionOptionsField({ id, options, onChange, error }: QuestionOptionsFieldProps): JSX.Element {
  return (
    <fieldset className="bloc champ" aria-describedby={error ? `${id}-erreur` : undefined}>
      <legend>Options<span className="requis" aria-hidden="true"> *</span></legend>
      {options.map((_option: string, _index: number): JSX.Element => (
        <div key={_index} className="ligne-option">
          <input type="text" aria-label={`Option ${_index + 1}`} value={_option} onChange={(_event): void => onChange(setOptionField(options, _index, _event.target.value))} />
          <button type="button" className="lien-action neutre" aria-label={`Retirer l'option ${_index + 1}`} disabled={!canRemoveOptionField(options.length)} onClick={(): void => onChange(removeOptionField(options, _index))}>×</button>
        </div>
      ))}
      {error ? <small id={`${id}-erreur`} className="erreur-champ" role="alert">{error}</small> : null}
      <button type="button" className="lien-action" onClick={(): void => onChange(addOptionField(options))}>+ Option</button>
    </fieldset>
  );
}