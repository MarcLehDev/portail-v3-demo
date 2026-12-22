import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import type { ConditionRow } from './conditionRows';
import { eligibleSources, type SurveyQuestion } from './eligibleSources';
import { QuestionConditionsField } from './QuestionConditionsField';

const Q2: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
const Q3: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3';
const PAGE_2: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
const ROW: ConditionRow = { sourceQuestionId: Q2, expectedValue: 'Salarié', effect: 'visibility' };

function show(_rows: ConditionRow[], _error?: string, _sources?: SurveyQuestion[]): ReturnType<typeof vi.fn> {
  const onChange = vi.fn();
  const sources: SurveyQuestion[] = _sources ?? eligibleSources(SAMPLE_SURVEY, Q3, PAGE_2);
  render(<div className="gestion"><QuestionConditionsField id="q" rows={_rows} sources={sources} onChange={onChange} error={_error} /></div>);
  return onChange;
}

function selectOf(_label: string): HTMLSelectElement {
  const element: HTMLElement = screen.getByLabelText(_label);
  if (!(element instanceof HTMLSelectElement)) throw new Error(`${_label} is not a select.`);
  return element;
}

describe('QuestionConditionsField: rows', () => {
  it('says the question always shows when there is no dependency', () => {
    show([]);
    expect(screen.getByText("Aucune dépendance : la question s'affiche toujours.")).toBeTruthy();
  });

  it('adds an empty row with « + Dépendance »', async () => {
    const onChange = show([ROW]);
    await userEvent.click(screen.getByRole('button', { name: '+ Dépendance' }));
    expect(onChange).toHaveBeenCalledWith([ROW, { sourceQuestionId: '', expectedValue: '', effect: 'visibility' }]);
  });

  it('removes the row asked for', async () => {
    const onChange = show([ROW, { ...ROW, expectedValue: 'Indépendant' }]);
    await userEvent.click(screen.getByRole('button', { name: 'Retirer la dépendance 2' }));
    expect(onChange).toHaveBeenCalledWith([ROW]);
  });
});

describe('QuestionConditionsField: choices', () => {
  it('offers the expected answers of the chosen source, and none without a source', () => {
    show([ROW, { ...ROW, sourceQuestionId: '' }]);
    expect([...selectOf('Réponse attendue de la dépendance 1').options].map((_o) => _o.value)).toEqual(['', 'Indépendant', 'Salarié']);
    expect(selectOf('Réponse attendue de la dépendance 2').disabled).toBe(true);
  });

  it('empties the expected answer when the source changes', async () => {
    const onChange = show([{ ...ROW, sourceQuestionId: '' }]);
    await userEvent.selectOptions(selectOf('Source de la dépendance 1'), Q2);
    expect(onChange).toHaveBeenCalledWith([{ sourceQuestionId: Q2, expectedValue: '', effect: 'visibility' }]);
  });

  it('changes the effect of the row only', async () => {
    const onChange = show([ROW, { ...ROW, effect: 'requirement' }]);
    await userEvent.selectOptions(selectOf('Effet de la dépendance 1'), 'requirement');
    expect(onChange).toHaveBeenCalledWith([{ ...ROW, effect: 'requirement' }, { ...ROW, effect: 'requirement' }]);
  });
});

describe('QuestionConditionsField: error', () => {
  it('shows the error under the list, and none without', () => {
    show([ROW], 'Source placée après.');
    expect(screen.getByRole('alert').textContent).toBe('Source placée après.');
  });

  it('shows no alert when there is no error', () => {
    show([ROW]);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('QuestionConditionsField: what the first tests do not pin', () => {
  it('shows the « always shows » note only when there is no row', () => {
    show([ROW]);
    expect(screen.queryByText("Aucune dépendance : la question s'affiche toujours.")).toBeNull();
  });

  it('offers the answers of the row source only, not those of the other sources', () => {
    const [q2] = eligibleSources(SAMPLE_SURVEY, Q3, PAGE_2);
    if (!q2) throw new Error('Q2 should be a source of Q3.');
    show([{ ...ROW, sourceQuestionId: 'autre' }], undefined, [q2, { ...q2, id: 'autre', number: 4, options: ['Oui', 'Non'] }]);
    expect([...selectOf('Réponse attendue de la dépendance 1').options].map((_o) => _o.value)).toEqual(['', 'Oui', 'Non']);
  });

  it('changes the second row, not the first', async () => {
    const onChange = show([ROW, ROW]);
    await userEvent.selectOptions(selectOf('Effet de la dépendance 2'), 'requirement');
    await userEvent.selectOptions(selectOf('Réponse attendue de la dépendance 2'), 'Indépendant');
    expect(onChange).toHaveBeenNthCalledWith(1, [ROW, { ...ROW, effect: 'requirement' }]);
    expect(onChange).toHaveBeenNthCalledWith(2, [ROW, { ...ROW, expectedValue: 'Indépendant' }]);
  });

  it('words the two effects', () => {
    show([ROW]);
    expect([...selectOf('Effet de la dépendance 1').options].map((_o) => _o.text)).toEqual(['Afficher si', 'Rendre requise si']);
  });
});