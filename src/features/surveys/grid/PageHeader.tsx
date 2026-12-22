import type { JSX } from 'react';
import { Icon } from '../../../components/Icon';
import type { Survey } from '../survey';
import type { GridDialog, GridPage } from './gridDialog';
import type { GridActions } from './useGridActions';

interface PageHeaderProps {
  survey: Survey;
  page: GridPage;
  actions: GridActions;
  open: boolean;
  onToggle: () => void;
  onOpen: (_dialog: GridDialog) => void;
}

function MoveButtons({ survey, page, actions }: Pick<PageHeaderProps, 'survey' | 'page' | 'actions'>): JSX.Element {
  const move = (_offset: -1 | 1): void => void actions.movePage({ surveyId: survey.id, pageId: page.id, offset: _offset });
  return (
    <>
      <button type="button" className="lien-action neutre" aria-label={`Monter la page ${page.rank}`} title="Monter la page" disabled={page.rank <= 1} onClick={(): void => move(-1)}><Icon name="arrow-up" /></button>
      <button type="button" className="lien-action neutre bas" aria-label={`Descendre la page ${page.rank}`} title="Descendre la page" disabled={page.rank >= survey.pages.length} onClick={(): void => move(1)}><Icon name="arrow-up" /></button>
    </>
  );
}

/** The title line of a page: fold, name, count, and what can be done to the page (move, rename, add a question, insert a page after). */
export function PageHeader({ survey, page, actions, open, onToggle, onOpen }: PageHeaderProps): JSX.Element {
  const count: string = `${page.questions.length} ${page.questions.length > 1 ? 'questions' : 'question'}`;
  return (
    <span className="groupe-contenu">
      <button type="button" className={open ? 'lien-action neutre repli ouvert' : 'lien-action neutre repli'} aria-expanded={open} aria-label={`Replier la page ${page.rank}`} onClick={onToggle}><Icon name="chevron-right" /></button>
      <span className="titre-page">{`Page ${page.rank} — ${page.title}`}</span>
      <span className="groupe-info">{count}</span>
      <span className="groupe-actions">
        <MoveButtons survey={survey} page={page} actions={actions} />
        <button type="button" className="lien-action neutre" aria-label={`Renommer la page ${page.rank}`} title="Renommer la page" onClick={(): void => onOpen({ kind: 'page', page, afterPageId: null })}><Icon name="pencil" /></button>
        <button type="button" className="lien-action neutre" aria-label={`Ajouter une question à la page ${page.rank}`} title="Ajouter une question" onClick={(): void => onOpen({ kind: 'question', question: null, pageId: page.id })}><Icon name="plus-circle" /></button>
        <button type="button" className="lien-action neutre" aria-label={`Insérer une page après la page ${page.rank}`} title="Insérer une page après" onClick={(): void => onOpen({ kind: 'page', page: null, afterPageId: page.id })}><Icon name="folder" /></button>
      </span>
    </span>
  );
}
