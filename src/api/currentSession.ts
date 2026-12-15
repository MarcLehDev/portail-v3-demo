import { useMutation, useQuery, useQueryClient, type QueryClient, type UseMutationResult, type UseQueryResult } from '@tanstack/react-query';
import { api } from './client';
import { CSRF_HEADER } from './antiforgery';
import type { components } from './schema';

/** The open session, as the API describes it. */
export type Session = components['schemas']['Session'];

const SESSION_KEY: readonly string[] = ['session'];
const REFRESH_EVERY_MS: number = 5 * 60 * 1000;
const AUTOMATIC_HEADER: { 'X-Portail-Automatique': '1' } = { 'X-Portail-Automatique': '1' };

/**
 * Tells whether a read of the session is a background refresh, which must not extend the session, or a call the user caused.
 * `_alreadyKnown` is true when the cache already holds a session (the read refreshes it) and false on the first read of a page.
 */
export function isAutomaticRead(_alreadyKnown: boolean): boolean {
  return _alreadyKnown;
  
}

/** Reads GET /api/v1/session; a refused read (401 included) throws, the expiry middleware having already sent the user to the sign-in screen. */
export async function readSession(_automatic: boolean): Promise<Session> {
  const result = await api.GET('/api/v1/session', { params: { header: _automatic ? AUTOMATIC_HEADER : {} } });
  if (!result.response.ok || !result.data) throw new Error(`Session illisible (${result.response.status}).`);
  return result.data;
}

/** The current session, read when a protected page opens then refreshed in the background; never retried, a 401 is an answer. */
export function useSession(): UseQueryResult<Session> {
  return useQuery<Session>({
    queryKey: SESSION_KEY,
    queryFn: ({ client }): Promise<Session> => readSession(isAutomaticRead(client.getQueryData(SESSION_KEY) !== undefined)),
    retry: false,
    refetchInterval: REFRESH_EVERY_MS,
  });
}

/** Ends the session on the server; an already expired session (401) counts as signed out. */
export async function signOut(): Promise<undefined> {
  const { response } = await api.DELETE('/api/v1/session', { params: { header: CSRF_HEADER } });
  if (!response.ok && response.status !== 401) throw new Error(`Déconnexion impossible (${response.status}).`);
  return undefined;
}

/** Mutation behind the sign-out button: once signed out, nothing read under the old session may stay in the cache. */
export function useSignOut(): UseMutationResult<undefined, Error, undefined> {
  const client: QueryClient = useQueryClient();
  return useMutation<undefined, Error, undefined>({ mutationFn: signOut, onSuccess: (): void => client.clear() });
}
