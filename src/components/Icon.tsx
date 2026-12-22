import type { JSX } from 'react';
import bookOpen from '../assets/icons/book-open.svg?raw';
import flask from '../assets/icons/flask.svg?raw';
import home from '../assets/icons/home.svg?raw';
import layoutGrid from '../assets/icons/layout-grid.svg?raw';
import list from '../assets/icons/list.svg?raw';
import logOut from '../assets/icons/log-out.svg?raw';
import user from '../assets/icons/user.svg?raw';
import arrowLeft from '../assets/icons/arrow-left.svg?raw';
import arrowRight from '../assets/icons/arrow-right.svg?raw';
import arrowUp from '../assets/icons/arrow-up.svg?raw';
import folder from '../assets/icons/folder.svg?raw';
import link from '../assets/icons/link.svg?raw';
import lock from '../assets/icons/lock.svg?raw';
import pencil from '../assets/icons/pencil.svg?raw';
import plusCircle from '../assets/icons/plus-circle.svg?raw';
import trash from '../assets/icons/trash.svg?raw';
import checkCircle from '../assets/icons/check-circle.svg?raw';
import chevronRight from '../assets/icons/chevron-right.svg?raw';
import clock from '../assets/icons/clock.svg?raw';
import grip from '../assets/icons/grip.svg?raw';
import mail from '../assets/icons/mail.svg?raw';
import x from '../assets/icons/x.svg?raw';
import { TrustedHtml } from './TrustedHtml';

/** Icons of the charter (src/assets/icons) the screens use; one line here, one import above, per new icon. */
const ICONS = {
  'book-open': bookOpen,
  'flask': flask,
  'home': home,
  'layout-grid': layoutGrid,
  'list': list,
  'log-out': logOut,
  'user': user,
  'arrow-left': arrowLeft,
  'arrow-right': arrowRight,
  'arrow-up': arrowUp,
  'plus-circle': plusCircle,
  folder,
  link,
  lock,
  pencil,
  trash,
  'check-circle': checkCircle,
  'chevron-right': chevronRight,
  clock,
  grip,
  mail,
  x,
} as const;

export type IconName = keyof typeof ICONS;

/** A decorative icon of the charter, drawn with the colour of the text around it; the button that holds it carries the label. */
export function Icon({ name }: { name: IconName }): JSX.Element {
  return <TrustedHtml as="span" className="icone" html={ICONS[name]} decorative />;
}
