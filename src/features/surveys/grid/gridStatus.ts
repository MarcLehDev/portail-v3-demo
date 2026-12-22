import { SurveyRefusedError, SurveyUpstreamError } from '../survey';

const FAILED: string = "L'action a échoué.";
const MAY_HAVE_CHANGED: string = " L'état a peut-être changé : la grille montre le sondage relu.";
const HOUR_OF_PARIS: Intl.DateTimeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });

/** What the line under the toolbar of the grid says about the last action. */
export interface GridStatus {
  /** False for a refusal: the line is drawn as an alert. */
  ok: boolean;
  text: string;
}

/** « <action> · enregistré à HH:MM » (hour of Paris), once the server confirmed the action. */
export function toSavedStatus(_from: string, _at: Date): GridStatus {
  return { ok: true, text: `${_from} · enregistré à ${HOUR_OF_PARIS.format(_at)}` };
}

/** The reason of a refusal: the sentence of the server; when the survey service failed halfway, it says the state may have changed. */
export function toFailureStatus(_from: unknown): GridStatus {
  if (_from instanceof SurveyUpstreamError) return { ok: false, text: _from.message + (_from.stateMayHaveChanged ? MAY_HAVE_CHANGED : '') };
  return { ok: false, text: _from instanceof SurveyRefusedError ? _from.message : FAILED };
}
