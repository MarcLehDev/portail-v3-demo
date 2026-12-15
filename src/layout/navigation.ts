import type { IconName } from '../components/Icon';

/** A page the menu leads to. By default it is lit on its address and under it; `exact` limits it to its address and `also`. */
export interface NavLink {
  id: string;
  label: string;
  /** Icon of the charter drawn before the label; the entries of the first level have one, the pages of a group have none. */
  icon?: IconName;
  /** Title of the screen when it differs from the label of the link (the home link leads to the « Tableau de bord »). */
  title?: string;
  to: string;
  exact?: boolean;
  also?: string[];
}

/** A collapsible group of links. `also` lists its own pages that are not one of its links (the settings index). */
export interface NavGroup {
  id: string;
  label: string;
  icon?: IconName;
  children: NavLink[];
  also?: string[];
}

export type NavItem = NavLink | NavGroup;

/** Menu of the portal, in the order and with the addresses of the current one. The mail accounts come with the mail module. */
export const NAVIGATION: NavItem[] = [
  { id: 'accueil', label: 'Accueil', icon: 'home', title: 'Tableau de bord', to: '/', exact: true },
  { id: 'emails', label: 'E-mails', icon: 'mail', children: [{ id: 'emails-boites', label: 'Boîtes de réception', to: '/Mails' }] },
  {
    id: 'activite',
    label: 'Activité',
    icon: 'clock',
    children: [
      { id: 'activite-vue', label: 'Vue activité', to: '/Projets', exact: true, also: ['/Projets/Gantt', '/Projets/Calendrier'] },
      { id: 'activite-clients', label: 'Clients', to: '/Projets/Clients' },
      { id: 'activite-agents', label: 'Accès agents', to: '/Profil/AccesAgents' },
    ],
  },
  { id: 'sondages', label: 'Sondage', icon: 'list', to: '/Sondages' },
  {
    id: 'profil',
    label: 'Paramétrages',
    icon: 'user',
    also: ['/Profil'],
    children: [
      { id: 'profil-comptes', label: 'Comptes e-mail', to: '/Profil/CompteEmail' },
      { id: 'profil-agendas', label: 'Agendas Google', to: '/Profil/AgendasGoogle' },
      { id: 'profil-personas', label: 'Personas d’écriture', to: '/Profil/Persona' },
      { id: 'profil-expediteurs', label: 'Expéditeurs', to: '/Profil/Expediteurs' },
      { id: 'profil-categories', label: 'Catégories de mails', to: '/Profil/Categories' },
      { id: 'profil-connexions', label: 'Connexions IA', to: '/Profil/ConnexionsIa' },
      { id: 'profil-appareils', label: 'Appareils de confiance', to: '/Profil/Appareils' },
      { id: 'profil-notifications', label: 'Notifications', to: '/Profil/Notifications' },
    ],
  },
  { id: 'laboratoire', label: 'Laboratoire de modèles', icon: 'flask', to: '/Laboratoire' },
  { id: 'charte', label: 'Charte', icon: 'book-open', to: '/Information/Charte', exact: true },
];

/** Lower-cases an address and drops its trailing slash, so that /Sondages/ and /sondages compare equal. */
function normalize(_path: string): string {
  const lower: string = _path.toLowerCase();
  return lower.length > 1 && lower.endsWith('/') ? lower.slice(0, -1) : lower;
}

/** True when the page shown is this link: its address, one of its `also`, or (unless `exact`) an address under it. */
export function isActive(_link: NavLink, _pathname: string): boolean {
  const page: string = normalize(_pathname);
  const own: string = normalize(_link.to);
  if ([own, ...(_link.also ?? []).map(normalize)].includes(page)) return true;
  return !_link.exact && page.startsWith(`${own}/`);
}

/** Id of the group that holds the page shown, or null on a page outside of the groups. A link wins over the settings index. */
export function activeGroupId(_pathname: string): string | null {
  const groups: NavGroup[] = NAVIGATION.filter((_item): _item is NavGroup => 'children' in _item);
  const byLink: NavGroup | undefined = groups.find((_group) => _group.children.some((_child) => isActive(_child, _pathname)));
  if (byLink) return byLink.id;
  const own: NavGroup | undefined = groups.find((_group) => (_group.also ?? []).map(normalize).includes(normalize(_pathname)));
  return own?.id ?? null;
}

/** Title of the page shown, for the bar of the phone: the one of the link that is current, empty on a page the menu does not know. */
export function pageTitle(_pathname: string): string {
  const links: NavLink[] = NAVIGATION.flatMap((_item: NavItem) => ('children' in _item ? _item.children : [_item]));
  const current: NavLink | undefined = links.find((_link: NavLink) => isActive(_link, _pathname));
  return current ? (current.title ?? current.label) : '';
}
