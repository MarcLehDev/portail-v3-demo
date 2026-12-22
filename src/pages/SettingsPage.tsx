import type { JSX } from 'react';
import { Link } from 'react-router';
import { ManagementTable, type Column } from '../components/ManagementTable/ManagementTable';
import { NAVIGATION, type NavGroup, type NavLink } from '../layout/navigation';
import { SETTING_DESCRIPTIONS } from './settingsDescriptions';

const SETTINGS_ID: string = 'profil';

function settingLinks(): NavLink[] {
  const group = NAVIGATION.find((_item): _item is NavGroup => _item.id === SETTINGS_ID);
  return group ? group.children : [];
}

const COLUMNS: Column<NavLink>[] = [
  { id: 'setting', header: 'Réglage', className: 'principal', sortValue: (_link: NavLink) => _link.label, cell: (_link: NavLink) => <Link to={_link.to}>{_link.label}</Link> },
  { id: 'purpose', header: 'À quoi il sert', sortValue: (_link: NavLink) => SETTING_DESCRIPTIONS[_link.id] ?? '', cell: (_link: NavLink) => SETTING_DESCRIPTIONS[_link.id] ?? '' },
];

/** « Paramétrages »: an entry to each setting, the same list as the menu; the screens arrive with their modules. */
export function SettingsPage(): JSX.Element {
  return (
    <section className="gestion" aria-label="Paramétrages">
      <div className="entete-page"><h1>Paramétrages</h1></div>
      <ManagementTable caption="Réglages du portail" columns={COLUMNS} rows={settingLinks()} rowKey={(_link: NavLink) => _link.id} empty="Aucun réglage disponible." />
    </section>
  );
}
