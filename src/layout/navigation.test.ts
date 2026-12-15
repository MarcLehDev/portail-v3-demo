import { activeGroupId, isActive, NAVIGATION, pageTitle, type NavGroup, type NavLink } from './navigation';

function link(_id: string): NavLink {
  const found: NavLink | undefined = NAVIGATION.flatMap((_item) => ('children' in _item ? _item.children : [_item])).find(
    (_candidate) => _candidate.id === _id,
  );
  if (!found) throw new Error(`Unknown navigation link: ${_id}`);
  return found;
}

describe('isActive', () => {
  it('lights the home link on the root only', () => {
    expect(isActive(link('accueil'), '/')).toBe(true);
    expect(isActive(link('accueil'), '/Sondages')).toBe(false);
  });

  it('ignores the case and a trailing slash', () => {
    expect(isActive(link('sondages'), '/sondages/')).toBe(true);
    expect(isActive(link('activite-vue'), '/projets/')).toBe(true);
  });

  it('lights a link on its sub-pages but not on a longer first segment', () => {
    expect(isActive(link('sondages'), '/Sondages/Detail/12')).toBe(true);
    expect(isActive(link('sondages'), '/SondagesArchives')).toBe(false);
  });

  it('lights the activity view on its three views but not on Clients', () => {
    expect(isActive(link('activite-vue'), '/Projets')).toBe(true);
    expect(isActive(link('activite-vue'), '/Projets/Gantt')).toBe(true);
    expect(isActive(link('activite-vue'), '/Projets/Calendrier')).toBe(true);
    expect(isActive(link('activite-vue'), '/Projets/Clients')).toBe(false);
  });
});

describe('activeGroupId', () => {
  it('names the group that holds the page shown', () => {
    expect(activeGroupId('/Profil/Appareils')).toBe('profil');
    expect(activeGroupId('/Projets/Clients')).toBe('activite');
    expect(activeGroupId('/Mails')).toBe('emails');
  });

  it('gives the access of the agents to the activity group, not to the settings', () => {
    expect(activeGroupId('/Profil/AccesAgents')).toBe('activite');
  });

  it('opens the settings group on its own page', () => {
    expect(activeGroupId('/Profil')).toBe('profil');
  });

  it('opens no group on a page outside of them', () => {
    expect(activeGroupId('/')).toBeNull();
    expect(activeGroupId('/Information/Charte')).toBeNull();
  });
});

describe('NAVIGATION', () => {
  it('has the three collapsible groups of the current portal, the settings one being named Paramétrages', () => {
    const groups: NavGroup[] = NAVIGATION.filter((_item): _item is NavGroup => 'children' in _item);
    expect(groups.map((_group) => _group.label)).toEqual(['E-mails', 'Activité', 'Paramétrages']);
  });
});

describe('pageTitle', () => {
  it('is the title of the screen for the home page and the label of the link for the others', () => {
    expect(pageTitle('/')).toBe('Tableau de bord');
    expect(pageTitle('/Profil/Appareils')).toBe('Appareils de confiance');
    expect(pageTitle('/Projets/Gantt')).toBe('Vue activité');
  });

  it('is empty on a page the menu does not know', () => {
    expect(pageTitle('/Adresse/Inconnue')).toBe('');
  });
});

describe('NAVIGATION icons', () => {
  it('gives an icon to every entry of the first level, as the current portal does', () => {
    const missing: string[] = NAVIGATION.filter((_item) => !_item.icon).map((_item) => _item.id);
    expect(missing).toEqual([]);
  });
});
