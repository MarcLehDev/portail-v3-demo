import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { surveysInProgressListed } from '../api/mocks';
import { SidePanel } from '../layout/SidePanel';
import { server } from './server';

/** Renders the right panel the way the app composes it: with its query client and router, the survey summary reading one open survey. */
export function renderPanel(): RenderResult {
  server.use(surveysInProgressListed);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><SidePanel /></MemoryRouter></QueryClientProvider>);
}
