import { http, HttpResponse } from 'msw';
import type { components } from './schema';

type Health = components['schemas']['Health'];
type Problem = components['schemas']['Problem'];
type Device = components['schemas']['Device'];
type HomeWidget = components['schemas']['HomeWidget'];
type Charte = components['schemas']['Charte'];

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

/** Two trusted devices, the second being the one making the request (« Cet appareil »). */
export const SAMPLE_DEVICES: Device[] = [
  { id: 'd1', label: 'Firefox sur Linux', addedAt: '2026-11-20T08:00:00Z', lastActivityAt: '2026-12-12T18:30:00Z', endsAt: '2027-01-11T18:30:00Z', isCurrent: false },
  { id: 'd2', label: 'Chrome sur Windows', addedAt: '2026-12-01T09:00:00Z', lastActivityAt: '2026-12-13T10:00:00Z', endsAt: '2027-01-12T10:00:00Z', isCurrent: true },
];

/** Fake BFF, typed by the contract: a handler whose body drifts from the contract no longer compiles. */
export const healthy = http.get('/health', () => HttpResponse.json<Health>({ status: 'Healthy' }));

/** The BFF answering its 503 problem. */
export const unavailable = http.get('/health', () =>
  HttpResponse.json<Problem>({ title: 'Service indisponible.', status: 503 }, { status: 503, headers: { 'Content-Type': 'application/problem+json' } }),
);

/** The device list: two devices, one of them current. */
export const devicesListed = http.get('/api/v1/devices', () => HttpResponse.json<Device[]>(SAMPLE_DEVICES));

/** The device list when no device is trusted. */
export const devicesEmpty = http.get('/api/v1/devices', () => HttpResponse.json<Device[]>([]));

/** The device list answering its 503 problem. */
export const devicesUnavailable = http.get('/api/v1/devices', () =>
  HttpResponse.json<Problem>({ title: 'La liste des appareils est indisponible. Réessayez dans un instant.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** Cutting a device: accepted. */
export const deviceCut = http.delete('/api/v1/devices/:id', () => new HttpResponse(null, { status: 204 }));

/** Cutting a device that is no longer connected. */
export const deviceAlreadyGone = http.delete('/api/v1/devices/:id', () =>
  HttpResponse.json<Problem>({ title: "Cet appareil n'est plus connecté.", status: 404 }, { status: 404, headers: PROBLEM_JSON }),
);

/** Two trial widgets, the way the BFF lists them in development: a healthy one and one whose data source is down. */
export const SAMPLE_WIDGETS: HomeWidget[] = [
  { id: 'essai-sain', title: 'Widget d’essai', listTitle: 'Widget d’essai', defaultColumns: 3, minColumns: 2, hiddenByDefault: false },
  { id: 'essai-panne', title: 'Widget en panne', listTitle: 'Widget en panne', defaultColumns: 3, minColumns: 1, hiddenByDefault: false },
];

/** The widget list: the two trial widgets. */
export const homeWidgetsListed = http.get('/api/v1/home/widgets', () => HttpResponse.json<HomeWidget[]>(SAMPLE_WIDGETS));

/** The widget list when no module registers a widget. */
export const homeWidgetsEmpty = http.get('/api/v1/home/widgets', () => HttpResponse.json<HomeWidget[]>([]));

/** The widget list answering its 503 problem. */
export const homeWidgetsUnavailable = http.get('/api/v1/home/widgets', () =>
  HttpResponse.json<Problem>({ title: 'Indisponible.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** The charter: version, two tokens, two icons and a rendered rule. */
export const SAMPLE_CHARTE: Charte = {
  version: '0.14.0',
  rulesHtml: '<h1>Charte graphique</h1>\n<p>Une seule couleur de marque.</p>\n',
  colors: [{ name: '--accent', value: '#6D28D9' }, { name: '--ink', value: '#111827' }],
  icons: [
    { name: 'home', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 12l9-9 9 9"/></svg>' },
    { name: 'x', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' },
  ],
};

/** The charter. */
export const charteRead = http.get('/api/v1/charte', () => HttpResponse.json<Charte>(SAMPLE_CHARTE));

/** The charter answering its 503 problem. */
export const charteUnavailable = http.get('/api/v1/charte', () =>
  HttpResponse.json<Problem>({ title: 'La charte graphique est indisponible.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** Default handlers of the tests: a healthy BFF. */
export const handlers = [healthy];
