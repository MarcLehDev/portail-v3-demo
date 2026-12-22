import type { JSX } from 'react';
import type { IconName } from '../components/Icon';
import { SurveysSummary } from '../features/surveys/inprogress/SurveysSummary';

/** A summary of the « À suivre » panel: its content is shown in the panel, or in a temporary window from the rail. */
export interface SummarySlot {
  id: string;
  title: string;
  railLabel: string;
  icon: IconName;
  content: JSX.Element;
}

function Unavailable(): JSX.Element {
  return <p className="resume-indisponible">Indisponible</p>;
}

/** The slots of the panel. Each module replaces the content of its slot when it arrives (mail, polls, activity). */
export const SUMMARIES: SummarySlot[] = [
  { id: 'emails', title: 'Résumé des e-mails', railLabel: 'Consulter le résumé des e-mails', icon: 'mail', content: <Unavailable /> },
  { id: 'sondages', title: 'Résumé des sondages', railLabel: 'Consulter le résumé des sondages', icon: 'check-circle', content: <SurveysSummary /> },
  { id: 'activite', title: 'Résumé Activité', railLabel: 'Consulter le résumé Activité', icon: 'clock', content: <Unavailable /> },
];
