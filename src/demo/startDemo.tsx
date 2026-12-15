import { createRoot } from 'react-dom/client';
import { setupWorker } from 'msw/browser';
import { BASE_URL } from '../app/basePath';
import { installWidgetResolver } from '../home/widgetResolver';
import { DemoBanner } from './DemoBanner';
import { createDemoHandlers } from './demoHandlers';
import { resolveDemoWidget } from './demoWidgets';
import './demo.css';

/** Puts the notice of the demo outside the application's root, so no screen has to know about it. */
function showBanner(): void {
  const host: HTMLElement = document.createElement('div');
  document.body.append(host);
  createRoot(host).render(<DemoBanner />);
}

/**
 * Turns the front into a demo before its first render: the service worker answers every call of the API with fictitious data, the home
 * screen reads the demo tiles, and a banner says so. Resolves once the worker controls the page, so no call goes out before it.
 */
export async function startDemo(): Promise<void> {
  const worker = setupWorker(...createDemoHandlers(window.sessionStorage));
  await worker.start({ serviceWorker: { url: `${BASE_URL}mockServiceWorker.js` }, onUnhandledFrame: 'bypass', quiet: true });
  installWidgetResolver(resolveDemoWidget);
  showBanner();
}
