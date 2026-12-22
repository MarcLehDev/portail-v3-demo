import type { JSX } from 'react';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import type { Column } from '../../components/ManagementTable/ManagementTable';
import { useLabRows, type VariantProps } from './useLabRows';

interface Sender {
  id: string;
  address: string;
  name: string;
  status: string;
}

const SEED: Sender[] = [
  { id: 's1', address: 'anne@exemple.example', name: 'Anne Martin', status: 'contact' },
  { id: 's2', address: 'paul@exemple.example', name: 'Paul Durand', status: 'contact' },
  { id: 's3', address: 'promo@boutique.example', name: '', status: 'spam' },
  { id: 's4', address: 'noreply@banque.example', name: 'Ma banque', status: 'ignore' },
  { id: 's5', address: 'inconnu@ailleurs.example', name: '', status: 'a-classer' },
];

const COLUMNS: Column<Sender>[] = [
  { id: 'address', header: 'Adresse', className: 'principal', sortValue: (_s: Sender) => _s.address, cell: (_s: Sender) => _s.address },
  { id: 'name', header: 'Nom', sortValue: (_s: Sender) => _s.name, cell: (_s: Sender) => _s.name || '—' },
];

const GROUPS = [{ key: 'contact', label: 'Contact' }, { key: 'spam', label: 'Spam' }, { key: 'ignore', label: 'Ignoré' }];

const stretch = (_s: Sender): Sender => ({ ..._s, name: 'Un expéditeur au nom vraiment très long '.repeat(6) });

/** Expéditeurs: the rows grouped by status, sorted inside each group, with the count of addresses. */
export function SendersVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<Sender>(SEED, _props, stretch);
  return (
    <ManagementScreen title="Expéditeurs" caption="Expéditeurs (essai)" note="Les adresses qui t’écrivent, rangées par statut." columns={COLUMNS} rows={lab.rows}
      rowKey={(_s: Sender) => _s.id} rowLabel={(_s: Sender) => _s.address} empty="Aucun expéditeur." error={lab.error} onRetry={lab.retry}
      groupBy={(_s: Sender) => _s.status} groupOrder={GROUPS} groupUnit={['adresse', 'adresses']} />
  );
}
