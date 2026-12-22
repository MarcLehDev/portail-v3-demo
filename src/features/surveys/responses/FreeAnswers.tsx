import { useState, type JSX } from 'react';
import { filterAnswers, formatMoment } from './responseFormat';
import type { FreeTextQuestion, SurveyAnswerSet } from './responses';

function AnswerRow({ response, questions }: { response: SurveyAnswerSet; questions: FreeTextQuestion[] }): JSX.Element {
  return (
    <tr>
      <td className="date">{formatMoment(response.submittedAt)}</td>
      <td className="session">{response.sessionId}</td>
      {questions.map((_q) => {
        const text: string = response.answers[_q.id] ?? '';
        return <td key={_q.id} className={text === '' ? 'vide' : undefined}>{text === '' ? '—' : text}</td>;
      })}
    </tr>
  );
}

interface FreeAnswersProps {
  surveyId: string;
  questions: FreeTextQuestion[];
  responses: SurveyAnswerSet[];
}

/** The free-text answers in a filterable table, and the CSV export (served by the BFF with its byte order mark, so Excel reads the accents). */
export function FreeAnswers({ surveyId, questions, responses }: FreeAnswersProps): JSX.Element {
  const [term, setTerm] = useState<string>('');
  const shown: SurveyAnswerSet[] = filterAnswers(responses, questions, term);
  return (
    <>
      <h2>Réponses libres</h2>
      <div className="outils-reponses">
        <input type="search" placeholder="Filtrer les réponses…" aria-label="Filtrer les réponses libres" value={term} onChange={(_e): void => setTerm(_e.target.value)} />
        <a className="btn" href={`/api/v1/surveys/${surveyId}/responses.csv`} download>Exporter en CSV</a>
      </div>
      <div className="tableau-cadre">
        <table className="tableau">
          <thead><tr><th>Date</th><th>Session</th>{questions.map((_q) => <th key={_q.id}>{_q.text}</th>)}</tr></thead>
          <tbody>{shown.map((_r) => <AnswerRow key={_r.id} response={_r} questions={questions} />)}</tbody>
        </table>
      </div>
      {shown.length === 0 ? <p className="note" role="status">Aucune réponse ne correspond au filtre.</p> : null}
    </>
  );
}
