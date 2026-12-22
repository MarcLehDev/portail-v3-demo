import type { JSX } from 'react';
import { Link } from 'react-router';
import { formatDay } from '../responses/responseFormat';
import { useInProgress, type SurveyInProgress } from './readInProgress';

const RING_CIRCUMFERENCE: string = '188.5';

/** The gauge: a grey track and an arc of the share of the target reached, its offset computed by the server (attributes, never inline style). */
function Gauge({ survey }: { survey: SurveyInProgress }): JSX.Element {
  return (
    <svg className="jauge" viewBox="0 0 72 72" role="img" aria-label={`${survey.percent} % de l'objectif atteint`}>
      <circle className="jauge-piste" cx="36" cy="36" r="30" />
      <circle className="jauge-anneau" cx="36" cy="36" r="30" transform="rotate(-90 36 36)" strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={survey.ringOffset} />
      <text className="jauge-valeur" x="36" y="41" textAnchor="middle">{survey.percent} %</text>
    </svg>
  );
}

function Line({ survey }: { survey: SurveyInProgress }): JSX.Element {
  const many: boolean = survey.responseCount > 1;
  return (
    <li className="sondage-ouvert">
      <Gauge survey={survey} />
      <div>
        <Link className="sondage-titre" to={`/Sondages/Edit/${survey.id}`}>{survey.title}</Link>
        <p className="sondage-reponses">
          <Link to={`/Sondages/Reponses/${survey.id}`}>{survey.responseCount}</Link>{` ${many ? 'réponses reçues' : 'réponse reçue'} sur ${survey.target} attendues`}
        </p>
        <p className="sondage-fin">{`jusqu'au ${formatDay(survey.endDate)}`}</p>
      </div>
    </li>
  );
}

/** Tile « Sondages en cours »: one line per open survey, or the red sentence of the service when it is down (the tile alone fails). */
export function SurveysWidget(): JSX.Element {
  const query = useInProgress();
  if (query.error) {
    // .gestion carries the red message and the text button of the portal, which the home tile does not have on its own.
    return <div className="gestion"><p className="erreur" role="alert">{query.error.message} <button type="button" className="lien-action" onClick={(): void => void query.refetch()}>Réessayer</button></p></div>;
  }
  if (!query.data) return <p className="tile-unavailable" role="status">Chargement ...</p>;
  if (query.data.length === 0) return <p className="tile-unavailable">Aucun sondage en cours.</p>;
  return <ul className="sondages-ouverts">{query.data.map((_s) => <Line key={_s.id} survey={_s} />)}</ul>;
}
