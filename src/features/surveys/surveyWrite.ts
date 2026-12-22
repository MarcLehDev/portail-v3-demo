import type { components } from '../../api/schema';
import { SurveyRefusedError, SurveyUpstreamError, type Survey } from './survey';

type Refusal = components['schemas']['SurveyRefusal'];

/** What a write of the typed client gives back, whatever the route: the survey read again, or a refusal. */
interface WriteResult {
  data?: Survey;
  error?: Refusal;
  response: Response;
}

/**
 * Turns the answer of a write into the survey read again. A refusal (422) throws a SurveyRefusedError and changes nothing;
 * a failure of the survey service (502) throws a SurveyUpstreamError carrying the survey read again; `_refused` is the
 * sentence used when the server sent none.
 */
export async function toSurvey(_from: Promise<WriteResult>, _refused: string): Promise<Survey> {
  const result: WriteResult = await _from;
  if (result.response.ok && result.data) return result.data;
  throw toRefusal(result.error, result.response.status, _refused);
}

/** The error a refused or failed write throws: a SurveyUpstreamError for a 502, a SurveyRefusedError otherwise. */
export function toRefusal(_from: Refusal | undefined, _status: number, _refused: string): SurveyRefusedError {
  const message: string = _from?.title ?? _refused;
  if (_status === 502) return new SurveyUpstreamError(message, _from?.survey ?? null, _from?.stateMayHaveChanged ?? false);
  return new SurveyRefusedError(message, _from?.errors ?? {});
}
