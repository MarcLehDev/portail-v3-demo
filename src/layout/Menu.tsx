import { useState, type JSX } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '../components/Icon';
import { activeGroupId, isActive, NAVIGATION, type NavGroup, type NavItem, type NavLink } from './navigation';

/** Folds and unfolds the user asked for, valid for one page only. */
interface Choices {
  pathname: string;
  byGroup: Record<string, boolean>;
}

/**
 * Main navigation of the portal. Only the group of the page shown is unfolded; a group folded or unfolded by hand
 * stays so until the page changes, and nothing is stored in the browser.
 */
export function Menu(): JSX.Element {
  const pathname: string = useLocation().pathname;
  const [choices, setChoices] = useState<Choices>({ pathname, byGroup: {} });
  const forThisPage: Record<string, boolean> = choices.pathname === pathname ? choices.byGroup : {};
  const activeId: string | null = activeGroupId(pathname);
  const isOpen = (_id: string): boolean => forThisPage[_id] ?? _id === activeId;
  const toggle = (_id: string): void => setChoices({ pathname, byGroup: { ...forThisPage, [_id]: !isOpen(_id) } });
  return (
    <nav aria-label="Navigation principale">
      <ul className="menu">
        {NAVIGATION.map((_item: NavItem) => (
          <li key={_item.id}>
            {'children' in _item ? (
              <MenuGroup group={_item} pathname={pathname} open={isOpen(_item.id)} holdsPage={_item.id === activeId} onToggle={() => toggle(_item.id)} />
            ) : (
              <MenuLink link={_item} pathname={pathname} />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MenuLink({ link, pathname }: { link: NavLink; pathname: string }): JSX.Element {
  return (
    <Link className="nav-link" to={link.to} aria-current={isActive(link, pathname) ? 'page' : undefined}>
      {link.icon ? <Icon name={link.icon} /> : null}
      <span>{link.label}</span>
    </Link>
  );
}

interface MenuGroupProps {
  group: NavGroup;
  pathname: string;
  open: boolean;
  holdsPage: boolean;
  onToggle: () => void;
}

function MenuGroup({ group, pathname, open, holdsPage, onToggle }: MenuGroupProps): JSX.Element {
  const listId: string = `menu-${group.id}-enfants`;
  return (
    <>
      <button className="menu-groupe-titre" type="button" aria-expanded={open} aria-controls={listId} onClick={onToggle}>
        {group.icon ? <Icon name={group.icon} /> : null}
        <span>{group.label}</span>
        {holdsPage && <span className="menu-contexte" aria-hidden="true">Page active</span>}
        <Icon name="chevron-right" />
      </button>
      <ul className="menu menu-comptes" id={listId} hidden={!open}>
        {group.children.map((_child: NavLink) => (
          <li key={_child.id}>
            <MenuLink link={_child} pathname={pathname} />
          </li>
        ))}
      </ul>
    </>
  );
}
