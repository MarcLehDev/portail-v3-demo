import type { JSX } from 'react';
import type { SurveyQuestion } from './eligibleSources';
import { addConditionRow, changeConditionSource, removeConditionRow, type ConditionRow } from './conditionRows';

interface QuestionConditionsFieldProps {
  id: string;
  rows: ConditionRow[];
  /** The closed-choice questions placed before the edited one (see eligibleSources). */
  sources: SurveyQuestion[];
  onChange: (_rows: ConditionRow[]) => void;
  /** The message under the list: the schema's or the server's. */
  error: string | undefined;
}

const EFFECTS: { value: ConditionRow['effect']; label: string }[] = [
  { value: 'visibility', label: 'Afficher si' },
  { value: 'requirement', label: 'Rendre requise si' },
];

/** The dependencies of a question: one row per condition, « source = answer », and what it does to the question. */
export function QuestionConditionsField({ id, rows, sources, onChange, error }: QuestionConditionsFieldProps): JSX.Element {
  return (
    <fieldset className="bloc champ" aria-describedby={error ? `${id}-erreur` : undefined}>
      <legend>Dépendances</legend>
      <p className="note">La source est une question à choix fermé placée avant celle-ci. Une réponse à une question masquée est retirée.</p>
      {rows.length === 0 ? <p className="note">Aucune dépendance : la question s'affiche toujours.</p> : null}
      {rows.map((_row: ConditionRow, _index: number): JSX.Element => (
        <ConditionRowFields key={_index} index={_index} row={_row} sources={sources} rows={rows} onChange={onChange} />
      ))}
      {error ? <small id={`${id}-erreur`} className="erreur-champ" role="alert">{error}</small> : null}
      <button type="button" className="lien-action" onClick={(): void => onChange(addConditionRow(rows))}>+ Dépendance</button>
    </fieldset>
  );
}

interface ConditionRowFieldsProps {
  index: number;
  row: ConditionRow;
  rows: ConditionRow[];
  sources: SurveyQuestion[];
  onChange: (_rows: ConditionRow[]) => void;
}

function replaceRow(_rows: ConditionRow[], _index: number, _patch: Partial<ConditionRow>): ConditionRow[] {
  return _rows.map((_row: ConditionRow, index: number): ConditionRow => (index === _index ? { ..._row, ..._patch } : _row));
}

/** One dependency: effect, source, expected answer (the options of the chosen source), and a cross to remove it. */
function ConditionRowFields({ index, row, rows, sources, onChange }: ConditionRowFieldsProps): JSX.Element {
  const source: SurveyQuestion | undefined = sources.find((_source: SurveyQuestion): boolean => _source.id === row.sourceQuestionId);
  return (
    <div className="ligne-condition">
      <select aria-label={`Effet de la dépendance ${index + 1}`} value={row.effect} onChange={(_event): void => onChange(replaceRow(rows, index, { effect: _event.target.value as ConditionRow['effect'] }))}>
        {EFFECTS.map((_effect) => <option key={_effect.value} value={_effect.value}>{_effect.label}</option>)}
      </select>
      <select aria-label={`Source de la dépendance ${index + 1}`} value={row.sourceQuestionId} onChange={(_event): void => onChange(changeConditionSource(rows, index, _event.target.value))}>
        <option value="">—</option>
        {sources.map((_source: SurveyQuestion): JSX.Element => <option key={_source.id} value={_source.id}>{`Q${_source.number} · ${_source.text}`}</option>)}
      </select>
      <select aria-label={`Réponse attendue de la dépendance ${index + 1}`} value={row.expectedValue} disabled={!source} onChange={(_event): void => onChange(replaceRow(rows, index, { expectedValue: _event.target.value }))}>
        <option value="">—</option>
        {(source?.options ?? []).map((_option: string): JSX.Element => <option key={_option} value={_option}>{_option}</option>)}
      </select>
      <button type="button" className="lien-action neutre" aria-label={`Retirer la dépendance ${index + 1}`} onClick={(): void => onChange(removeConditionRow(rows, index))}>×</button>
    </div>
  );
}