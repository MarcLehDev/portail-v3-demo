import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from './client';
import type { HomeWidget } from '../home/widgetRegistry';

const HOME_WIDGETS_KEY: readonly string[] = ['home', 'widgets'];
const UNAVAILABLE: string = 'Le tableau de bord est indisponible. Réessayez dans un instant.';

/** Reads GET /api/v1/home/widgets: descriptors only, in the server's default order. Any refusal throws the invitation to try again. */
export async function readHomeWidgets(): Promise<HomeWidget[]> {
  const result = await api.GET('/api/v1/home/widgets');
  if (!result.response.ok || !result.data) throw new Error(UNAVAILABLE);
  return result.data;
}

/** The widgets of the home screen; never retried, the page offers its own « Réessayer ». */
export function useHomeWidgets(): UseQueryResult<HomeWidget[]> {
  return useQuery<HomeWidget[]>({ queryKey: HOME_WIDGETS_KEY, queryFn: readHomeWidgets, retry: false });
}
