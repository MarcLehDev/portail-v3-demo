import type { JSX, RefObject } from 'react';
import { Link } from 'react-router';
import { Logo } from '../components/Logo';
import { MeldevButton } from './Meldev';
import { Menu } from './Menu';
import { SignOutButton } from './SignOutButton';
import { SummaryList } from './SummaryList';

interface SideMenuProps {
  /** True while the drawer is open (phone only). */
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  openerRef: RefObject<HTMLButtonElement | null>;
  drawerRef: RefObject<HTMLDialogElement | null>;
  /** True on a phone: the menu then lives in a drawer opened from the bar, and holds the summaries. */
  mobile: boolean;
  title: string;
}

/** Left column: the identity bar (brand, and on a phone the button of the drawer and the title of the page), then the menu. */
export function SideMenu({ open, onOpen, onClose, openerRef, drawerRef, mobile, title }: SideMenuProps): JSX.Element {
  return (
    <aside className="menu-lateral" aria-label="Menu">
      <div className="menu-identite">
        <Link className="brand" to="/">
          <Logo />
          <span className="brand-name">~PORTAIL-MLDEV</span>
        </Link>
        {mobile && <PhoneBar open={open} onOpen={onOpen} openerRef={openerRef} title={title} />}
      </div>
      <Drawer onClose={onClose} drawerRef={drawerRef} mobile={mobile} />
    </aside>
  );
}

interface DrawerProps {
  onClose: () => void;
  drawerRef: RefObject<HTMLDialogElement | null>;
  mobile: boolean;
}

/** What the drawer holds: on a phone its close button, the summaries and Meldèv; the sign-out button ends it everywhere. */
function DrawerContent({ onClose, mobile }: Pick<DrawerProps, 'onClose' | 'mobile'>): JSX.Element {
  return (
    <div className="menu-tiroir-contenu">
      {mobile && (
        <button className="menu-mobile-fermer" type="button" data-initial-focus onClick={onClose}>
          Fermer le menu
        </button>
      )}
      <Menu />
      {mobile && <SummaryList />}
      {mobile && <MeldevButton />}
      <div className="menu-bas">
        <SignOutButton />
      </div>
    </div>
  );
}

/**
 * The menu: a fixed column on a computer, a native modal <dialog> on a phone. A click on the dialog itself (its veil,
 * since the content fills the box) closes it; the focus trap, Escape and the inert page are the browser's.
 */
function Drawer({ onClose, drawerRef, mobile }: DrawerProps): JSX.Element {
  if (!mobile) {
    return (
      <div className="menu-tiroir" id="menu-mobile">
        <DrawerContent onClose={onClose} mobile={false} />
      </div>
    );
  }
  return (
    <dialog
      className="menu-tiroir"
      id="menu-mobile"
      ref={drawerRef}
      aria-label="Menu"
      onClose={onClose}
      onClick={(_event) => {
        if (_event.target === _event.currentTarget) onClose();
      }}
    >
      <DrawerContent onClose={onClose} mobile />
    </dialog>
  );
}

interface PhoneBarProps {
  open: boolean;
  onOpen: () => void;
  openerRef: RefObject<HTMLButtonElement | null>;
  title: string;
}

function PhoneBar({ open, onOpen, openerRef, title }: PhoneBarProps): JSX.Element {
  return (
    <>
      <button
        className="menu-mobile-bouton"
        type="button"
        ref={openerRef}
        aria-controls="menu-mobile"
        aria-expanded={open}
        aria-label="Menu"
        onClick={onOpen}
      >
        <Logo />
      </button>
      <p className="barre-titre" aria-hidden="true">
        {title}
      </p>
    </>
  );
}
