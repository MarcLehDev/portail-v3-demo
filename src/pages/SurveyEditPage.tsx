import { useState, type JSX } from 'react';
import { Link, useParams } from 'react-router';
import { GridDialogs } from '../features/surveys/grid/GridDialogs';
import type { GridDialog } from '../features/surveys/grid/gridDialog';
import { useSurvey } from '../features/surveys/grid/readSurvey';
import { DangerZone, ResponsesBanner, SurveySummary } from '../features/surveys/grid/SurveySummary';
import { SurveyGrid } from '../features/surveys/grid/SurveyGrid';
import { useGridActions, type GridActions } from '../features/surveys/grid/useGridActions';
import type { Survey } from '../features/surveys/survey';

const NOTE: string = "Changer la page d'une question entraîne ses voisines (vers l'avant : celles qui la suivent ; vers l'arrière : celles qui la précèdent). Glissez une ligne par sa poignée (ou Alt + flèches haut et bas au clavier) : un trait indique la destination. Une dépendance ne peut jamais pointer vers une question placée après elle : l'action est alors refusée. Chaque modification est enregistrée aussitôt.";

function countOf(_survey: Survey): string {
  const questions: number = _survey.pages.reduce((_sum: number, _page) => _sum + _page.questions.length, 0);
  return `${questions} ${questions > 1 ? 'questions' : 'question'} · ${_survey.pages.length} ${_survey.pages.length > 1 ? 'pages' : 'page'}`;
}

function Toolbar({ survey, actions, onOpen }: { survey: Survey; actions: GridActions; onOpen: (_dialog: GridDialog) => void }): JSX.Element {
  const lastPageId: string = survey.pages[survey.pages.length - 1]?.id ?? '';
  return (
    <div className="barre-outils">
      <button type="button" className="btn" onClick={(): void => onOpen({ kind: 'question', question: null, pageId: lastPageId })}>+ Question</button>
      <button type="button" className="btn btn-ghost" onClick={(): void => onOpen({ kind: 'page', page: null, afterPageId: null })}>+ Page</button>
      <span className="compte">{countOf(survey)}</span>
      {actions.status ? <span className={actions.status.ok ? 'statut-grille' : 'erreur'} role={actions.status.ok ? 'status' : 'alert'}>{actions.status.text}</span> : null}
    </div>
  );
}

/** The editor of one survey: its header, the grid of its questions page after page, the windows, and the danger zone. */
function SurveyEditor({ survey }: { survey: Survey }): JSX.Element {
  const actions: GridActions = useGridActions();
  const [dialog, setDialog] = useState<GridDialog | null>(null);
  const open = (_next: GridDialog): void => {
    if (_next.kind === 'delete-question' && survey.responseCount === 0) void actions.removeQuestion({ surveyId: survey.id, questionId: _next.question.id });
    else setDialog(_next);
  };
  return (
    <>
      <SurveySummary survey={survey} onEdit={(): void => open({ kind: 'survey' })} />
      <ResponsesBanner survey={survey} />
      <Toolbar survey={survey} actions={actions} onOpen={open} />
      <SurveyGrid survey={survey} actions={actions} onOpen={open} />
      <p className="note">{NOTE}</p>
      <DangerZone survey={survey} onDelete={(): void => open({ kind: 'delete-survey' })} />
      <GridDialogs survey={survey} dialog={dialog} actions={actions} onClose={(): void => setDialog(null)} />
    </>
  );
}

/** « Modifier le sondage » (/Sondages/Edit/:id): the survey read from the server, or the red sentence of its refusal. */
export function SurveyEditPage(): JSX.Element {
  const { id = '' } = useParams();
  const query = useSurvey(id);
  return (
    <section className="gestion" aria-label="Modifier le sondage">
      <Link className="lien-retour lien-action neutre" to="/Sondages">← Retour aux sondages</Link>
      {query.data ? <h1>{query.data.title}</h1> : <h1>Sondage</h1>}
      {query.error ? <p className="erreur" role="alert">{query.error.message} <button type="button" className="lien-action" onClick={(): void => void query.refetch()}>Réessayer</button></p> : null}
      {!query.data && !query.error ? <p className="note" role="status">Chargement ...</p> : null}
      {query.data ? <SurveyEditor survey={query.data} /> : null}
    </section>
  );
}
