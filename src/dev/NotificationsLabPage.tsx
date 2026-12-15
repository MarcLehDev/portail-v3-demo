import type { JSX } from 'react';
import { notify, type NotificationInput } from '../notifications/notify';

type LabCase = { label: string; run: () => void };

const LONG_TEXT: string = 'Le dossier « Factures 2026 » n’a pas pu être déplacé vers « Archives » parce que la boîte de destination est protégée et que le compte n’a pas le droit d’y écrire.';

function one(_input: NotificationInput): () => void {
  return () => notify(_input);
}

function six(): void {
  for (let i: number = 1; i <= 6; i++) notify({ level: 'success', title: `Notification ${i}` });
}

function sixErrors(): void {
  for (let i: number = 1; i <= 6; i++) notify({ level: 'error', title: `Erreur ${i}` });
}

const CASES: LabCase[] = [
  { label: 'Succès (6 s)', run: one({ level: 'success', title: 'Mail déplacé', detail: 'vers Ulules.' }) },
  { label: 'Information (6 s)', run: one({ level: 'info', title: 'Synchronisation en cours' }) },
  { label: 'Avertissement (8 s)', run: one({ level: 'warning', title: 'Boîte presque pleine', detail: '92 % utilisés.' }) },
  { label: 'Erreur (reste)', run: one({ level: 'error', title: 'Envoi impossible', detail: 'Réessayez dans un instant.' }) },
  { label: 'Avec « Annuler »', run: one({ level: 'success', title: 'Mail supprimé', action: { label: 'Annuler', onAction: () => window.alert('Suppression annulée') } }) },
  { label: 'Erreur avec « Réessayer »', run: one({ level: 'error', title: 'Échec', action: { label: 'Réessayer', onAction: () => window.alert('Nouvelle tentative') } }) },
  { label: 'Texte très long', run: one({ level: 'error', title: LONG_TEXT, detail: LONG_TEXT }) },
  { label: 'HTML dans le texte', run: one({ level: 'info', title: '<img src=x onerror=alert(1)>', detail: '<b>gras ?</b>' }) },
  { label: 'Six succès (limite de cinq)', run: six },
  { label: 'Six erreurs', run: sixErrors },
];

/**
 * Development-only screen: one button per case of notify(), to see the notifications of the frame (Sonner) at work and,
 * at step 7, to check their styles. Reached at /Dev/Notifications, absent from the production build.
 */
export function NotificationsLabPage(): JSX.Element {
  return (
    <section>
      <h1>Essai des notifications</h1>
      <p>Chaque bouton appelle notify() ; les notifications s’affichent en bas à gauche, dans le cadre.</p>
      <ul>
        {CASES.map((_case) => (
          <li key={_case.label}>
            <button type="button" onClick={_case.run}>{_case.label}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
