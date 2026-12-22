import type { JSX } from 'react';
import { Link } from 'react-router';
import type { SurveyListItem } from './surveySort';

export const STATE_LABELS : Record<SurveyListItem['state'], string> = {active:'Actif', upcoming :'À venir', ended : 'Échu', inactive : 'Inactif'};

/** The state of a survey as a pill holding its word, tinted by its class : the colour backs the word, it never replaces it. */
export function StateBadge({state} : {state : SurveyListItem['state']}) : JSX.Element {
    return <span className={`etat etat-${state}`}>{STATE_LABELS[state]}</span>
}

/** "Modifier" always; "Réponse (n)" only one the survey has been answered. */
export function SurveyActions({survey} : {survey : SurveyListItem}) : JSX.Element {
return (
    <>
        <Link className="lien-action neutre" to={`/Sondages/Edit/${survey.id}`}>Modifier</Link>
        {survey.responseCount > 0 ? <Link className="lien-action" to={`/Sondages/Reponses/${survey.id}`}>Réponses ({survey.responseCount})</Link> : null}
    </>
    );
}