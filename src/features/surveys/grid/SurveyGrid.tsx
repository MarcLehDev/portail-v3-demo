import { useState, type JSX } from 'react';
import type { Survey } from '../survey';
import type { GridDialog, GridPage } from './gridDialog';
import { PageHeader } from './PageHeader';
import { QuestionRow } from './QuestionRow';
import type { GridActions } from './useGridActions';
import { PAGE_DROP_PREFIX, useGridDrag, type GridDrag } from './useGridDrag';

const COLUMN_COUNT: number = 8;
const EMPTY_PAGE: string = 'Page vide : ajoutez-y une question. Elle ne sera pas affichée au participant.';

interface SurveyGridProps {
  survey: Survey;
  actions: GridActions;
  onOpen: (_dialog: GridDialog) => void;
}

function PageBody({ survey, page, actions, gridDrag, onOpen }: SurveyGridProps & { page: GridPage; gridDrag: GridDrag }): JSX.Element {
  if (page.questions.length === 0) {
    return <tr><td colSpan={COLUMN_COUNT} className="page-vide" {...gridDrag.drag.tileProps(PAGE_DROP_PREFIX + page.id, true)}>{EMPTY_PAGE}</td></tr>;
  }
  return <>{page.questions.map((_question) => <QuestionRow key={_question.id} survey={survey} question={_question} actions={actions} gridDrag={gridDrag} onOpen={onOpen} />)}</>;
}

/** The grid of the questions, page after page: each page is a block with its title line, its rows, and a drop target when empty. */
export function SurveyGrid({ survey, actions, onOpen }: SurveyGridProps): JSX.Element {
  const [folded, setFolded] = useState<string[]>([]);
  const gridDrag: GridDrag = useGridDrag(survey, actions.place);
  const toggle = (_pageId: string): void => setFolded((_ids: string[]) => (_ids.includes(_pageId) ? _ids.filter((_id: string) => _id !== _pageId) : [..._ids, _pageId]));
  return (
    <div className="tableau-cadre">
      <table className="tableau tableau-questions">
        <caption className="sr-only">Questions du sondage, par page</caption>
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">Déplacer</span></th><th scope="col">#</th><th scope="col">Libellé</th><th scope="col">Type</th>
            <th scope="col">Requise</th><th scope="col">Dépend.</th><th scope="col">Page</th><th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        {[...survey.pages].sort((a, b) => a.rank - b.rank).map((_page: GridPage) => (
          <tbody key={_page.id} className="groupe-bloc">
            <tr>
              <th scope="rowgroup" colSpan={COLUMN_COUNT} className="groupe" {...gridDrag.drag.tileProps(PAGE_DROP_PREFIX + _page.id, true)}>
                <PageHeader survey={survey} page={_page} actions={actions} open={!folded.includes(_page.id)} onToggle={(): void => toggle(_page.id)} onOpen={onOpen} />
              </th>
            </tr>
            {folded.includes(_page.id) ? null : <PageBody survey={survey} page={_page} actions={actions} gridDrag={gridDrag} onOpen={onOpen} />}
          </tbody>
        ))}
      </table>
    </div>
  );
}
