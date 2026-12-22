import type { JSX } from 'react';
import { useInProgress } from './readInProgress';

/** Content of the « Résumé des sondages » slot of « À suivre »: the number of active surveys, or « Indisponible » while the service is down. */
export function SurveysSummary(): JSX.Element {
  const query = useInProgress();
  if (query.error) return <p className="resume-indisponible">Indisponible</p>;
  if (!query.data) return <p className="resume-indisponible" role="status">Chargement ...</p>;
  return <p className="resume-ligne"><span>Sondages actifs</span><strong>{query.data.length}</strong></p>;
}
