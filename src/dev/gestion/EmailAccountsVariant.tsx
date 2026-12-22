import type { JSX } from 'react';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import type { Column } from '../../components/ManagementTable/ManagementTable';
import type { SheetConfig, SheetRenderContext, SheetValues } from '../../components/SheetDialog/sheetTypes';
import { newId, useLabRows, type VariantProps } from './useLabRows';

interface EmailAccount {
  id: string;
  address: string;
  server: string;
  managed: boolean;
}

const SEED: EmailAccount[] = [
  { id: 'm1', address: 'alice@exemple.invalid', server: 'imap.example.org', managed: false },
  { id: 'm2', address: 'bruno@exemple.invalid', server: 'imap.example.org', managed: false },
  { id: 'm3', address: 'systeme@portail.local', server: 'géré par le portail', managed: true },
];

const COLUMNS: Column<EmailAccount>[] = [
  { id: 'address', header: 'Adresse', className: 'principal', sortValue: (_a: EmailAccount) => _a.address, cell: (_a: EmailAccount) => _a.address },
  { id: 'server', header: 'Serveur', className: 'secondaire', cell: (_a: EmailAccount) => _a.server },
];

const stretch = (_a: EmailAccount): EmailAccount => ({ ..._a, address: `${'une-adresse-vraiment-tres-longue-'.repeat(5)}${_a.address}` });

/** The rich sheet of an account: the screen draws its own form (renderSheet) in the same dialog. */
function AccountForm({ context }: { context: SheetRenderContext<EmailAccount> }): JSX.Element {
  const field = (_name: string, _label: string): JSX.Element => (
    <div className="champ">
      <label htmlFor={`compte-${_name}`}>{_label}</label>
      <input id={`compte-${_name}`} className="champ-pleine" value={context.values[_name] ?? ''} onChange={(_e): void => context.onChange(_name, _e.target.value)} />
      {context.errors[_name] ? <small className="erreur-champ" role="alert">{context.errors[_name]}</small> : null}
    </div>
  );
  return <div className="grille-champs">{field('address', 'Adresse e-mail')}{field('server', 'Serveur IMAP')}<small>Le mot de passe se règle sur l’onglet Sécurité (à venir).</small></div>;
}

/** Comptes e-mail: a sheet of the screen's own (renderSheet), and a read-only row that offers no action. */
export function EmailAccountsVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<EmailAccount>(SEED, _props, stretch);
  const save = async (_v: SheetValues, _editing: EmailAccount | null): Promise<void> => {
    const row: EmailAccount = { id: _editing?.id ?? newId(), address: _v.address ?? '', server: _v.server ?? '', managed: false };
    lab.setRows((_rows: EmailAccount[]) => (_editing ? _rows.map((_r: EmailAccount) => (_r.id === row.id ? row : _r)) : [..._rows, row]));
  };
  const sheet: SheetConfig<EmailAccount> = {
    fields: [{ name: 'address', label: 'Adresse e-mail', kind: 'text', required: true }, { name: 'server', label: 'Serveur IMAP', kind: 'text' }],
    titles: { add: 'Ajouter un compte', edit: 'Modifier le compte', duplicate: 'Dupliquer le compte' },
    toValues: (_a: EmailAccount) => ({ address: _a.address, server: _a.server }), onSave: save,
    renderSheet: (_context: SheetRenderContext<EmailAccount>) => <AccountForm context={_context} />,
  };
  return (
    <ManagementScreen title="Comptes e-mail" caption="Comptes e-mail (essai)" columns={COLUMNS} rows={lab.rows} rowKey={(_a: EmailAccount) => _a.id}
      rowLabel={(_a: EmailAccount) => _a.address} empty="Aucun compte e-mail." error={lab.error} onRetry={lab.retry} sheet={sheet}
      rules={{ readOnly: (_a: EmailAccount) => _a.managed }} capabilities={{ add: {}, edit: true }} />
  );
}
