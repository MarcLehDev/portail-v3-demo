import type { JSX } from 'react';
import { Icon } from '../../../components/Icon';
import { StateBadge } from '../list/SurveyCells';
import { formatDay } from '../list/surveyColumns';
import type { Survey } from '../survey';

/** The header of the survey as a line of facts (period, state, GDPR information, responses) and the way to change it. */
export function SurveySummary({ survey, onEdit }: { survey: Survey; onEdit: () => void }): JSX.Element {
  return (
    <dl className="resume-sondage">
      <div><dt>Période</dt><dd>{`${formatDay(survey.startDate)} → ${formatDay(survey.endDate)}`}</dd></div>
      <div><dt>Statut</dt><dd><StateBadge state={survey.state} /></dd></div>
      <div><dt>Information RGPD</dt><dd>{survey.showGdpr ? 'Affichée' : 'Masquée'}</dd></div>
      <div><dt>Réponses</dt><dd>{survey.responseCount}</dd></div>
      <button type="button" className="btn btn-ghost" onClick={onEdit}><Icon name="pencil" /> Modifier le sondage</button>
    </dl>
  );
}

/** What having responses changes, said before the grid: the type of a question is locked, deleting one erases its answers. */
export function ResponsesBanner({ survey }: { survey: Survey }): JSX.Element | null {
  if (survey.responseCount === 0) return null;
  return (
    <p className="bandeau">
      <Icon name="lock" />
      <span><strong>{`${survey.responseCount} réponse(s) existent déjà.`}</strong> Le type d'une question est verrouillé. Supprimer une question efface ses réponses (confirmation demandée).</span>
    </p>
  );
}

/** The last place of the page: deleting the survey for good, after a confirmation. */
export function DangerZone({ survey, onDelete }: { survey: Survey; onDelete: () => void }): JSX.Element {
  return (
    <section className="zone-danger" aria-labelledby="zone-danger-titre">
      <h2 id="zone-danger-titre">Zone dangereuse</h2>
      <p>Supprimer ce sondage efface définitivement ses pages, ses questions et <strong>{`ses ${survey.responseCount} réponse(s)`}</strong>.</p>
      <button type="button" className="btn btn-ghost" onClick={onDelete}>Supprimer le sondage</button>
    </section>
  );
}
