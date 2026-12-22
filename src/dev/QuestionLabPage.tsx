import { useEffect, useRef, useState, type JSX } from 'react';
import { SAMPLE_SURVEY } from '../api/mocks';
import type { Survey } from '../features/surveys/survey';
import type { SurveyQuestion } from '../features/surveys/question/eligibleSources';
import { QuestionDialog } from '../features/surveys/question/QuestionDialog';
import { installFakeQuestionBff, QUESTION_SCENARIOS, type QuestionScenario } from './question/fakeQuestionBff';

const QUESTIONS: SurveyQuestion[] = SAMPLE_SURVEY.pages.flatMap((_page) => _page.questions);
const FIRST_PAGE: string = SAMPLE_SURVEY.pages[0]?.id ?? '';

/** What the dialog is open on: a question to edit, or null for an addition. */
interface Opened {
  question: SurveyQuestion | null;
}

/** Puts the fake survey service in place of the network while the screen is shown. */
function useFakeBff(_scenario: QuestionScenario): void {
  const current = useRef<QuestionScenario>(_scenario);
  useEffect(() => {
    current.current = _scenario;
  }, [_scenario]);
  useEffect(() => installFakeQuestionBff(() => current.current), []);
}

function Scenarios({ scenario, locked, onScenario, onLocked }: {
  scenario: QuestionScenario;
  locked: boolean;
  onScenario: (_scenario: QuestionScenario) => void;
  onLocked: (_locked: boolean) => void;
}): JSX.Element {
  return (
    <>
      <div role="group" aria-label="Réponse du serveur" className="actions">
        {QUESTION_SCENARIOS.map((_s) => <button key={_s.id} type="button" className="btn btn-ghost" aria-pressed={scenario === _s.id} onClick={(): void => onScenario(_s.id)}>{_s.label}</button>)}
      </div>
      <p className="note"><label><input type="checkbox" checked={locked} onChange={(_e): void => onLocked(_e.target.checked)} /> Sondage avec réponses (type verrouillé)</label></p>
    </>
  );
}

/**
 * Development-only screen: opens the question dialog on a sample survey (an addition, three edits, a survey with responses) and the
 * limit cases of the survey service (accepted, refused with named fields, unreachable). No call reaches the network. Reached at
 * /Dev/Question, absent from the production build.
 */
export function QuestionLabPage(): JSX.Element {
  const [scenario, setScenario] = useState<QuestionScenario>('accepted');
  const [locked, setLocked] = useState<boolean>(false);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  useFakeBff(scenario);
  const survey: Survey = { ...SAMPLE_SURVEY, typeLocked: locked };
  return (
    <section>
      <h1>Essai de la fenêtre de question</h1>
      <div className="gestion">
        <Scenarios scenario={scenario} locked={locked} onScenario={setScenario} onLocked={setLocked} />
        <div role="group" aria-label="Ouvrir" className="actions">
          <button type="button" className="btn" onClick={(): void => setOpened({ question: null })}>Ajouter une question</button>
          {QUESTIONS.map((_q) => <button key={_q.id} type="button" className="btn btn-ghost" onClick={(): void => setOpened({ question: _q })}>{`Modifier Q${_q.number} · ${_q.typeLabel}`}</button>)}
        </div>
        {saved ? <p className="note" role="status">{saved}</p> : null}
      </div>
      {opened ? (
        <QuestionDialog survey={survey} question={opened.question} pageId={FIRST_PAGE} onClose={(): void => setOpened(null)} onSaved={(_s: Survey): void => setSaved(`Enregistré : le sondage relu compte ${_s.questionCount} questions.`)} />
      ) : null}
    </section>
  );
}