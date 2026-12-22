import { SurveyRefusedError, SurveyUpstreamError } from '../survey';
import { toFailureStatus, toSavedStatus } from './gridStatus';

describe('toSavedStatus', () => {
  it('names the action and the hour of Paris', () => {
    expect(toSavedStatus('Question requise', new Date('2026-12-21T10:03:00Z'))).toEqual({ ok: true, text: 'Question requise · enregistré à 11:03' });
  });

  it('follows the summer hour', () => {
    expect(toSavedStatus('Page ajoutée', new Date('2026-07-21T10:03:00Z')).text).toBe('Page ajoutée · enregistré à 12:03');
  });
});

describe('toFailureStatus', () => {
  it('gives the sentence of a refusal, as an alert', () => {
    expect(toFailureStatus(new SurveyRefusedError('Refusé : source de Q4.', {}))).toEqual({ ok: false, text: 'Refusé : source de Q4.' });
  });

  it('says the state may have changed when the survey service failed halfway', () => {
    const error: SurveyUpstreamError = new SurveyUpstreamError("L'API des sondages est injoignable.", null, true);
    expect(toFailureStatus(error)).toEqual({ ok: false, text: "L'API des sondages est injoignable. L'état a peut-être changé : la grille montre le sondage relu." });
  });

  it('says nothing more when nothing was applied', () => {
    expect(toFailureStatus(new SurveyUpstreamError('Injoignable.', null, false)).text).toBe('Injoignable.');
  });

  it('gives a plain sentence for an error that is not a refusal', () => {
    expect(toFailureStatus(new TypeError('boom'))).toEqual({ ok: false, text: "L'action a échoué." });
  });
});
