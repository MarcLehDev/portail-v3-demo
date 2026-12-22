import type { JSX } from 'react';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import type { Column } from '../../components/ManagementTable/ManagementTable';
import type { SheetConfig, SheetValues } from '../../components/SheetDialog/sheetTypes';
import { newId, useLabRows, type VariantProps } from './useLabRows';

interface AgentAccess {
  id: string;
  name: string;
  scope: string;
}

const SEED: AgentAccess[] = [
  { id: 'g1', name: 'Claude Code', scope: 'Lecture et écriture' },
  { id: 'g2', name: 'Codex', scope: 'Lecture seule' },
];

const COLUMNS: Column<AgentAccess>[] = [
  { id: 'name', header: 'Agent', className: 'principal', sortValue: (_a: AgentAccess) => _a.name, cell: (_a: AgentAccess) => _a.name },
  { id: 'scope', header: 'Droits', cell: (_a: AgentAccess) => _a.scope },
];

const FIELDS: SheetConfig<AgentAccess>['fields'] = [
  { name: 'name', label: 'Nom de l’agent', kind: 'text', required: true, maxLength: 40 },
  { name: 'scope', label: 'Droits', kind: 'select', options: [{ value: 'Lecture seule', label: 'Lecture seule' }, { value: 'Lecture et écriture', label: 'Lecture et écriture' }] },
];

const stretch = (_a: AgentAccess): AgentAccess => ({ ..._a, name: `${_a.name} ${'avec un nom d’agent très long '.repeat(8)}` });

/** Accès agents: the creation answers with a token, shown once in the same dialog and gone when it closes. */
export function AgentAccessVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<AgentAccess>(SEED, _props, stretch);
  const create = async (_v: SheetValues): Promise<string> => {
    lab.setRows((_rows: AgentAccess[]) => [..._rows, { id: newId(), name: _v.name ?? '', scope: _v.scope ?? '' }]);
    return `mldev_essai_${Math.random().toString(36).slice(2, 12)}`;
  };
  const sheet: SheetConfig<AgentAccess> = {
    fields: FIELDS, titles: { add: 'Créer un accès', edit: 'Modifier l’accès', duplicate: 'Dupliquer l’accès' },
    toValues: (_a: AgentAccess) => ({ name: _a.name, scope: _a.scope }), onSave: create, resultLabel: 'Jeton d’accès',
  };
  return (
    <ManagementScreen title="Accès agents" caption="Accès agents (essai)" columns={COLUMNS} rows={lab.rows} rowKey={(_a: AgentAccess) => _a.id} rowLabel={(_a: AgentAccess) => _a.name}
      empty="Aucun accès agent." error={lab.error} onRetry={lab.retry} sheet={sheet}
      capabilities={{ add: { label: 'Créer un accès' }, delete: { label: 'Révoquer', consequence: 'L’agent perd son accès immédiatement.', confirmWhen: () => true, onDelete: (_a: AgentAccess) => lab.setRows((_r: AgentAccess[]) => _r.filter((_x: AgentAccess) => _x.id !== _a.id)) } }} />
  );
}
