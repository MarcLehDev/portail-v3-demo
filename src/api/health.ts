import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from './client';

/** What the front knows of the BFF: up, or down (503 or unreachable). */
export type HealthState = 'available' | 'unavailable';

/** Reads GET /health once; a 503 or a network error both mean unavailable, never an exception. */
export async function readHealth(): Promise<HealthState> {
  try {
    const { response } = await api.GET('/health');
    return response.ok ? 'available' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}

/** The BFF health, read once per page and not retried: the page shows the answer as it is. */
export function useHealth(): UseQueryResult<HealthState> {
  return useQuery({ queryKey: ['health'], queryFn: readHealth, retry: false });
}
