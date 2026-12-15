import { useRef, type JSX } from 'react';
import { Outlet, useLocation } from 'react-router';
import { NotificationToaster } from '../notifications/NotificationToaster';
import { pageTitle } from './navigation';
import { SideMenu } from './SideMenu';
import { SidePanel } from './SidePanel';
import { PHONE_QUERY, useMediaQuery } from './useMediaQuery';
import { useMobileDrawer } from './useMobileDrawer';
import { useScrolled } from './useScrolled';

/**
 * The frame every signed-in page lives in: the menu stays mounted while the page in the <Outlet /> changes.
 * On a computer the menu and the « À suivre » panel are fixed on each side of the page; on a phone the menu becomes
 * a drawer (with the summaries under it) opened from a bar that turns transparent when the page scrolls.
 */
export function AppFrame(): JSX.Element {
  const mobile: boolean = useMediaQuery(PHONE_QUERY);
  const main = useRef<HTMLElement | null>(null);
  const { open, openDrawer, close, openerRef, drawerRef } = useMobileDrawer(mobile, main);
  const scrolled: boolean = useScrolled();
  const classes: string = ['cadre', open && 'menu-ouvert', scrolled && 'entete-defilee'].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      <SideMenu open={open} onOpen={openDrawer} onClose={close} openerRef={openerRef} drawerRef={drawerRef} mobile={mobile} title={pageTitle(useLocation().pathname)} />
      <main className="cadre-contenu" ref={main} tabIndex={-1} aria-label="Espace de travail">
        <Outlet />
      </main>
      {!mobile && <SidePanel />}
      <NotificationToaster />
    </div>
  );
}
