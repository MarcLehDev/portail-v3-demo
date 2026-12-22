import type { JSX } from 'react';
import { Icon } from '../../../components/Icon';
import { RowHandle } from '../../../components/ManagementTable/RowHandle';
import type { Survey } from '../survey';
import type { GridDialog, GridQuestion } from './gridDialog';
import type { GridDrag } from './useGridDrag';
import type { GridActions } from './useGridActions';

/** The dependency of a question: an arrow when it depends on others, a link when others depend on it (as on the mockup); the detail is read on hover and on focus. */
function DependencyCell({ question }: { question: GridQuestion }): JSX.Element {
  if (question.conditions.length === 0 && question.targets.length === 0) return <span aria-label="Aucune dépendance">—</span>;
  const depends: string = `Dépend de : ${question.dependencies.join(' ; ')}`;
  const sources: string = `Sert de source à : ${question.targets.join(', ')}`;
  return (
    <>
      {question.conditions.length > 0 ? <span className="dep" tabIndex={0} role="img" aria-label={depends} title={depends}><Icon name="arrow-right" /></span> : null}
      {question.targets.length > 0 ? <span className="dep" tabIndex={0} role="img" aria-label={sources} title={sources}><Icon name="link" /></span> : null}
    </>
  );
}

interface QuestionRowProps {
  survey: Survey;
  question: GridQuestion;
  actions: GridActions;
  gridDrag: GridDrag;
  onOpen: (_dialog: GridDialog) => void;
}

function PageSelect({ survey, question, actions }: Pick<QuestionRowProps, 'survey' | 'question' | 'actions'>): JSX.Element {
  const change = (_pageId: string): void => void actions.changePage({ surveyId: survey.id, questionId: question.id, pageId: _pageId });
  return (
    <select aria-label={`Page de Q${question.number}`} value={question.pageId} onChange={(_event): void => change(_event.target.value)}>
      {survey.pages.map((_page) => <option key={_page.id} value={_page.id}>{`${_page.rank} · ${_page.title}`}</option>)}
    </select>
  );
}

/** One question of the grid: its handle, number, text, type, required box, dependency, page and its two actions. */
export function QuestionRow({ survey, question, actions, gridDrag, onOpen }: QuestionRowProps): JSX.Element {
  const mark = gridDrag.drag.mark?.target === question.id ? (gridDrag.drag.mark.after ? 'drop-after' : 'drop-before') : undefined;
  const label: string = `Q${question.number}`;
  return (
    <tr data-question={question.id} className={mark} {...gridDrag.drag.tileProps(question.id, true)}>
      <td className="poignee">
        <RowHandle label={`Déplacer ${label} : glisser, ou Alt et flèches`} drag={gridDrag.drag.handleProps(question.id)} onKeyDown={(_event): void => gridDrag.onKeyDown(_event, question.id)} />
      </td>
      <td className="numero">{label}</td>
      <td className="libelle">{question.text}</td>
      <td><span className="pastille-type">{question.typeLabel}</span></td>
      <td><input type="checkbox" aria-label={`Requise : ${label}`} checked={question.required} onChange={(): void => void actions.setRequired({ surveyId: survey.id, questionId: question.id, required: !question.required })} /></td>
      <td className="dependance"><DependencyCell question={question} /></td>
      <td><PageSelect survey={survey} question={question} actions={actions} /></td>
      <td className="actions-ligne">
        <button type="button" className="lien-action neutre" aria-label={`Modifier ${label}`} title="Modifier" onClick={(): void => onOpen({ kind: 'question', question, pageId: question.pageId })}><Icon name="pencil" /></button>
        <button type="button" className="lien-action danger" aria-label={`Supprimer ${label}`} title="Supprimer" onClick={(): void => onOpen({ kind: 'delete-question', question })}><Icon name="trash" /></button>
      </td>
    </tr>
  );
}
