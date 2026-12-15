import type { ComponentType } from 'react';
import { AgentAccessVariant } from './AgentAccessVariant';
import { AiConnectionsVariant } from './AiConnectionsVariant';
import { CategoriesVariant } from './CategoriesVariant';
import { DevicesVariant } from './DevicesVariant';
import { EmailAccountsVariant } from './EmailAccountsVariant';
import { SendersVariant } from './SendersVariant';
import type { Scenario, VariantProps } from './useLabRows';

/** A variant of the lab: one management screen to come, drawn with fake rows. */
export interface LabVariant {
  label: string;
  component: ComponentType<VariantProps>;
}

/** One variant per management screen the portal will have. The label is also the title of the screen. */
export const VARIANTS: LabVariant[] = [
  { label: 'Appareils de confiance', component: DevicesVariant },
  { label: 'Connexions IA', component: AiConnectionsVariant },
  { label: 'Comptes e-mail', component: EmailAccountsVariant },
  { label: 'Expéditeurs', component: SendersVariant },
  { label: 'Catégories', component: CategoriesVariant },
  { label: 'Accès agents', component: AgentAccessVariant },
];

/** The limit cases a fake service can produce, one button each. */
export const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: 'empty', label: 'Vide' },
  { id: 'loading', label: 'Chargement' },
  { id: 'error', label: 'Erreur réseau' },
  { id: 'long', label: 'Très long texte' },
  { id: 'expired', label: 'Session expirée' },
];
