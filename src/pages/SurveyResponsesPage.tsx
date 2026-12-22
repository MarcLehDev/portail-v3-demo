import type { JSX } from 'react';
import { Link, useParams } from 'react-router';
import { FreeAnswers } from '../features/surveys/responses/FreeAnswers';
import { QuestionChartCard } from '../features/surveys/responses/QuestionChartCard';
import { useResponses } from '../features/surveys/responses/readResponses';
import { formatDay } from '../features/surveys/responses/responseFormat';
import type { SurveyResponses } from '../features/surveys/responses/responses';
import { SummaryCards } from '../features/surveys/responses/SummaryCards';

/** What follows the indicators: the pies and the free answers, or the sentence saying nobody answered. */
function ResponsesBody({ data }: { data: SurveyResponses }): JSX.Element {
  if (data.responses.length === 0) return <p className="note">Aucune réponse pour ce sondage pour le moment.</p>;
  return (
    <>
      <h2>Questions à échelle et à choix fermé</h2>
      <div className="camemberts">{data.charts.map((_c) => <QuestionChartCard key={_c.questionId} chart={_c} />)}</div>
      <FreeAnswers surveyId={data.surveyId} questions={data.freeTextQuestions} responses={data.responses} />
    </>
  );
}

/** « Réponses » (/Sondages/Reponses/:id): the figures of one survey, or the red sentence of the refusal. */
export function SurveyResponsesPage(): JSX.Element {
  const { id = '' } = useParams();
  const query = useResponses(id);
  const data: SurveyResponses | undefined = query.data;
  return (
    <section className="gestion" aria-label="Réponses du sondage">
      <Link className="lien-retour lien-action neutre" to="/Sondages">← Retour aux sondages</Link>
      <h1>{data ? data.title : 'Réponses'}</h1>
      {data ? <p className="note">{`Du ${formatDay(data.startDate)} au ${formatDay(data.endDate)}`}</p> : null}
      {query.error ? <p className="erreur" role="alert">{query.error.message} <button type="button" className="lien-action" onClick={(): void => void query.refetch()}>Réessayer</button></p> : null}
      {!data && !query.error ? <p className="note" role="status">Chargement ...</p> : null}
      {data ? <SummaryCards summary={data.summary} /> : null}
      {data ? <ResponsesBody data={data} /> : null}
    </section>
  );
}
