import './app/zodConfig';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient } from '@tanstack/react-query';
import { App } from './App';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/appareils.css';
import './styles/cadre.css';
import './styles/accueil.css';
import './styles/pages.css';
import './styles/gestion.css';
import './styles/reponses.css';

/**
 * In the demo build only, the network is simulated before anything renders. The comparison is written here, not behind a shared constant:
 * Vite replaces VITE_DEMO by a literal, the bundler drops the branch, and MSW stays out of the other builds.
 */
async function prepare(): Promise<void> {
  if (import.meta.env.VITE_DEMO === 'true') await (await import('./demo/startDemo')).startDemo();
}

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable.');
await prepare();
createRoot(root).render(
  <StrictMode>
    <App client={new QueryClient()} />
  </StrictMode>,
);
