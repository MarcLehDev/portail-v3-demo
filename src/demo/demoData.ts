import type { components } from '../api/schema';

type Device = components['schemas']['Device'];
type HomeWidget = components['schemas']['HomeWidget'];
type Charte = components['schemas']['Charte'];
type CharteColor = components['schemas']['CharteColor'];

/** The only credentials the demo accepts, shown in its banner: nothing secret, nothing real. */
export const DEMO_PASSWORD: string = 'demo';
export const DEMO_CODE: string = '123456';

/** Icons of the front, read as text at build time: the demo charter shows the very icons the screens use. */
const ICON_FILES: Record<string, string> = import.meta.glob('../assets/icons/*.svg', { query: '?raw', import: 'default', eager: true });

/** Fictitious trusted devices: the second one is « this device ». No real browser, place or person. */
export function demoDevices(): Device[] {
  return [
    { id: 'demo-1', label: 'Firefox sur Linux', addedAt: '2026-11-20T08:00:00Z', lastActivityAt: '2026-12-12T18:30:00Z', endsAt: '2027-01-11T18:30:00Z', isCurrent: false },
    { id: 'demo-2', label: 'Chrome sur Windows', addedAt: '2026-12-01T09:00:00Z', lastActivityAt: '2026-12-13T10:00:00Z', endsAt: '2027-01-12T10:00:00Z', isCurrent: true },
    { id: 'demo-3', label: 'Safari sur iPhone', addedAt: '2026-12-05T19:15:00Z', lastActivityAt: '2026-12-14T07:45:00Z', endsAt: '2027-01-13T07:45:00Z', isCurrent: false },
  ];
}

/** The tiles of the demo home screen, in the order the server would list them. */
export const DEMO_WIDGETS: HomeWidget[] = [
  { id: 'demo-mails', title: 'Mails récents', listTitle: 'Mails récents', defaultColumns: 3, minColumns: 2, hiddenByDefault: false },
  { id: 'demo-agenda', title: 'Agenda de la semaine', listTitle: 'Agenda', defaultColumns: 3, minColumns: 2, hiddenByDefault: false },
  { id: 'demo-activite', title: 'Activité', listTitle: 'Activité', defaultColumns: 2, minColumns: 2, hiddenByDefault: false },
  { id: 'demo-soldes', title: 'Soldes', listTitle: 'Soldes', defaultColumns: 2, minColumns: 1, hiddenByDefault: false },
  { id: 'demo-notes', title: 'Notes', listTitle: 'Notes', defaultColumns: 2, minColumns: 1, hiddenByDefault: true },
];

const DEMO_COLORS: CharteColor[] = [
  { name: '--accent', value: '#6D28D9' },
  { name: '--accent-ink', value: '#FFFFFF' },
  { name: '--ink', value: '#111827' },
  { name: '--ink-soft', value: '#374151' },
  { name: '--ink-muted', value: '#4B5563' },
  { name: '--ink-faint', value: '#6B7280' },
  { name: '--ink-ghost', value: '#9CA3AF' },
  { name: '--bg', value: '#FFFFFF' },
  { name: '--bg-alt', value: '#F9FAFB' },
  { name: '--bg-raised', value: '#FAFAFA' },
];

const DEMO_RULES: string = [
  '<h1>Charte graphique (démonstration)</h1>',
  '<p>Une seule couleur de marque, le violet. Texte sombre sur fond clair, lisible au contraste AA.</p>',
  '<p>Les icônes ci-dessus sont celles des écrans de cette démonstration ; les couleurs, celles de la feuille de style.</p>',
  '<p>Cette page est une copie en lecture seule : ici, les données sont fictives.</p>',
].join('\n');

/** The charter of the demo: tokens and icons of the front itself, rules written for the demonstration. */
export function demoCharte(): Charte {
  const icons = Object.entries(ICON_FILES).map(([path, svg]) => ({ name: path.replace(/^.*\/(.+)\.svg$/, '$1'), svg }));
  return { version: '0.14.0', rulesHtml: DEMO_RULES, colors: DEMO_COLORS, icons };
}
