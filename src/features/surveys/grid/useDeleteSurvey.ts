import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { SURVEYS_KEY, SURVEY_KEY, type Survey } from '../survey';
import { toFailureStatus, type GridStatus } from './gridStatus';
import { deleteSurvey } from './surveyActions';

/** Deletes the survey, then forgets it (the list and the grid are read again) and goes back to the list. A refusal stays in the window. */
export function useDeleteSurvey(_survey: Survey): () => Promise<GridStatus> {
  const client: QueryClient = useQueryClient();
  const navigate = useNavigate();
  return async (): Promise<GridStatus> => {
    try {
      await deleteSurvey(_survey.id);
    } catch (_error: unknown) {
      return toFailureStatus(_error);
    }
    client.removeQueries({ queryKey: [SURVEY_KEY, _survey.id] });
    await client.invalidateQueries({ queryKey: [SURVEYS_KEY] });
    void navigate('/Sondages');
    return { ok: true, text: 'Sondage supprimé' };
  };
}
