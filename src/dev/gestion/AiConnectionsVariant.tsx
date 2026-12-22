import { useState, type JSX } from 'react';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import type { Column } from '../../components/ManagementTable/ManagementTable';
import type { SheetConfig, SheetValues } from '../../components/SheetDialog/sheetTypes';
import { newId, useLabRows, type VariantProps } from './useLabRows';

interface AiConnection {
  id: string;
  name: string;
  provider: string;
  model: string;
}

const SEED: AiConnection[] = [
  { id: 'c1', name: 'Anthropic principal', provider: 'anthropic', model: 'claude-sonnet-5-5' },
  { id: 'c2', name: 'OpenRouter essais', provider: 'openrouter', model: 'deepseek-chat' },
];

const COLUMNS: Column<AiConnection>[] = [
  { id: 'name', header: 'Connexion', className: 'principal', sortValue: (_c: AiConnection) => _c.name, cell: (_c: AiConnection) => _c.name },
  { id: 'provider', header: 'Fournisseur', sortValue: (_c: AiConnection) => _c.provider, cell: (_c: AiConnection) => _c.provider },
  { id: 'model', header: 'Modèle', className: 'secondaire', cell: (_c: AiConnection) => _c.model },
];

const FIELDS: SheetConfig<AiConnection>['fields'] = [
  { name: 'name', label: 'Nom', kind: 'text', required: true, maxLength: 60 },
  { name: 'provider', label: 'Fournisseur', kind: 'select', options: [{ value: 'anthropic', label: 'Anthropic' }, { value: 'openrouter', label: 'OpenRouter' }] },
  { name: 'model', label: 'Modèle', kind: 'text', required: true },
];

const stretch = (_c: AiConnection): AiConnection => ({ ..._c, name: `${_c.name} ${'avec un nom de connexion extraordinairement long '.repeat(6)}` });

/** Connexions IA (also the grammar of Personas and Clients): sheet to add, modify and duplicate, an extra action, a confirmed deletion. */
export function AiConnectionsVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<AiConnection>(SEED, _props, stretch);
  const [tested, setTested] = useState<string | null>(null);
  const save = async (_v: SheetValues, _editing: AiConnection | null): Promise<void> => {
    const row: AiConnection = { id: _editing?.id ?? newId(), name: _v.name ?? '', provider: _v.provider ?? '', model: _v.model ?? '' };
    lab.setRows((_rows: AiConnection[]) => (_editing ? _rows.map((_r: AiConnection) => (_r.id === row.id ? row : _r)) : [..._rows, row]));
  };
  const sheet: SheetConfig<AiConnection> = {
    fields: FIELDS, titles: { add: 'Ajouter une connexion', edit: 'Modifier la connexion', duplicate: 'Dupliquer la connexion' },
    toValues: (_c: AiConnection) => ({ name: _c.name, provider: _c.provider, model: _c.model }), onSave: save,
  };
  return (
    <ManagementScreen title="Connexions IA" caption="Connexions IA (essai)" note={tested ?? 'Les fournisseurs d’IA que le portail appelle.'} columns={COLUMNS} rows={lab.rows}
      rowKey={(_c: AiConnection) => _c.id} rowLabel={(_c: AiConnection) => _c.name} empty="Aucune connexion IA." error={lab.error} onRetry={lab.retry} sheet={sheet}
      rules={{ extraActions: () => [{ id: 'test', label: 'Tester l’accès', onClick: (_c: AiConnection): void => setTested(`Accès de « ${_c.name} » testé : réponse en 120 ms.`) }] }}
      capabilities={{
        add: {}, edit: true, duplicate: true,
        delete: { consequence: 'Les personas qui utilisent cette connexion perdent leur accès.', confirmWhen: () => true, onDelete: (_c: AiConnection) => lab.setRows((_r: AiConnection[]) => _r.filter((_x: AiConnection) => _x.id !== _c.id)) },
      }} />
  );
}
