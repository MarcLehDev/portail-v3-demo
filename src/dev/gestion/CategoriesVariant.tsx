import { useState, type JSX } from 'react';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import type { Column } from '../../components/ManagementTable/ManagementTable';
import type { SheetConfig, SheetValues } from '../../components/SheetDialog/sheetTypes';
import { newId, useLabRows, type VariantProps } from './useLabRows';

interface Category {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
}

const SEED: Category[] = [
  { id: 'k1', name: 'Boîte de réception', description: 'Catégorie par défaut, non supprimable.', isDefault: true },
  { id: 'k2', name: 'Factures', description: 'Justificatifs et abonnements.', isDefault: false },
  { id: 'k3', name: 'Newsletters', description: '', isDefault: false },
  { id: 'k4', name: 'Clients', description: 'Échanges avec les clients.', isDefault: false },
];

const COLUMNS: Column<Category>[] = [
  { id: 'name', header: 'Catégorie', className: 'principal', cell: (_c: Category) => _c.name },
  { id: 'description', header: 'Description', className: 'secondaire', cell: (_c: Category) => _c.description || '—' },
];

const SHEET_FIELDS: SheetConfig<Category>['fields'] = [
  { name: 'name', label: 'Nom', kind: 'text', required: true, maxLength: 40 },
  { name: 'description', label: 'Description', kind: 'textarea', maxLength: 200 },
];

const stretch = (_c: Category): Category => ({ ..._c, description: 'Une description très longue qui doit rester dans la cellule. '.repeat(8) });

/** Catégories: reordered by dragging or with Alt + arrows, a protected row, and a switch that makes saving the order fail. */
export function CategoriesVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<Category>(SEED, _props, stretch);
  const [refuse, setRefuse] = useState<boolean>(false);
  const move = async (_order: string[]): Promise<void> => {
    if (refuse) throw new Error('Le serveur a refusé le nouvel ordre.');
    lab.setRows((_rows: Category[]) => _order.flatMap((_k: string): Category[] => _rows.filter((_r: Category) => _r.id === _k)));
  };
  const save = async (_v: SheetValues, _editing: Category | null): Promise<void> => {
    const row: Category = { id: _editing?.id ?? newId(), name: _v.name ?? '', description: _v.description ?? '', isDefault: _editing?.isDefault ?? false };
    lab.setRows((_rows: Category[]) => (_editing ? _rows.map((_r: Category) => (_r.id === row.id ? row : _r)) : [..._rows, row]));
  };
  const sheet: SheetConfig<Category> = {
    fields: SHEET_FIELDS, titles: { add: 'Ajouter une catégorie', edit: 'Modifier la catégorie', duplicate: 'Dupliquer la catégorie' },
    toValues: (_c: Category) => ({ name: _c.name, description: _c.description }), onSave: save,
  };
  return (
    <>
      <label className="note"><input type="checkbox" checked={refuse} onChange={(_e): void => setRefuse(_e.target.checked)} /> Simuler un refus de l’enregistrement de l’ordre</label>
      <ManagementScreen title="Catégories" caption="Catégories (essai)" columns={COLUMNS} rows={lab.rows} rowKey={(_c: Category) => _c.id} rowLabel={(_c: Category) => _c.name}
        empty="Aucune catégorie." error={lab.error} onRetry={lab.retry} sheet={sheet} rules={{ protected: (_c: Category) => _c.isDefault }}
        capabilities={{ add: {}, edit: true, reorder: { onMove: move }, delete: { consequence: 'Les mails de cette catégorie reviennent dans la boîte de réception.', confirmWhen: () => true, onDelete: (_c: Category) => lab.setRows((_r: Category[]) => _r.filter((_x: Category) => _x.id !== _c.id)) } }} />
    </>
  );
}
