import type { UseQueryResult } from '@tanstack/react-query';
import { useState, type JSX } from 'react';
import { useNavigate } from 'react-router';
import { SurveyCreateDialog } from '../features/surveys/create/SurveyCreateDialog';
import { SurveyTable } from '../features/surveys/list/SurveyTable';
import { DEFAULT_SURVEY_SORT, type SurveyListItem, type SurveySort } from '../features/surveys/list/surveySort';
import { useSurveys } from '../features/surveys/list/useSurveys';

const EMPTY : string = 'Aucun sondage pour le moment. Créez-en un avec "Nouveau sondage".'

interface BodyProps {
    query:UseQueryResult<SurveyListItem[]>;
    sort : SurveySort;
    onSortChange:(_sort:SurveySort) => void;
}

/**What the list shows: the red message of the server, the loading note, the empty note, or the table */
function SurveysBody({query, sort, onSortChange} : BodyProps) : JSX.Element {
    if (query.error) {
        return (
            <p className="erreur" role="alert">
                {query.error.message} <button type="button" className="lien-action" 
                        onClick={():void => void query.refetch()}>Réessayer</button>
            </p>
        );
    }
    if (!query.data) return <p className="note" role="status">Chargement ...</p>
    if (query.data.length === 0) return <p className = "note"> {EMPTY}</p>
    return <SurveyTable rows={query.data} sort={sort} onSortChange={onSortChange} />;
}

/** "Sondages" : The list sorted by the server, and the dialog thant creates one, then opens its grid */
export function SurveysPage():JSX.Element {
    const navigate = useNavigate();
    const [sort, setSort] = useState<SurveySort>(DEFAULT_SURVEY_SORT);
    const [creating, setCreating] = useState<boolean>(false);
    const query : UseQueryResult<SurveyListItem[]> = useSurveys(sort);
    return (
        <section className="gestion" aria-label="Sondages">
            <div className="entete-page">
                <h1>Sondages</h1>
                <div className="actions">
                    <button type="button" className="btn" onClick={(): void => setCreating(true)}>Nouveau sondage</button>
                </div>
            </div>
            <SurveysBody query={query} sort={sort} onSortChange={setSort}/>
            {creating ?(
                <SurveyCreateDialog onClose={(): void => setCreating(false)}
                                    onCreated={(_id:string) : void => void navigate(`/Sondages/Edit/${_id}`)} />
            ): null}
        </section>
    );

}
