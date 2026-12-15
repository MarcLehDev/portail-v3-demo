import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from './client';
import type { components } from './schema';

export type Charte = components['schemas']['Charte'];
export type CharteColor = components['schemas']['CharteColor'];
export type CharteIcon = components['schemas']['CharteIcon'];

const CHARTE_KEY: readonly string[] = ['charte'];
const UNAVAILABLE: string = 'La charte graphique est indisponible. Réessayez dans un instant.';

/** Reads GET /api/v1/charte: the read-only copy of the design system. Any refusal throws the invitation to try again. */
export async function readCharte(): Promise<Charte> {
  const result = await api.GET('/api/v1/charte');
  if (!result.response.ok || !result.data) throw new Error(UNAVAILABLE);
  return result.data;
}

/** The charter; never retried, the page offers its own « Réessayer ». */
export function useCharte(): UseQueryResult<Charte> {
  return useQuery<Charte>({ queryKey: CHARTE_KEY, queryFn: readCharte, retry: false });
}
