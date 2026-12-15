import { useMutation, useQuery, useQueryClient, type QueryClient, type UseMutationResult, type UseQueryResult } from '@tanstack/react-query';
import { api } from './client';
import { CSRF_HEADER } from './antiforgery';
import type { components } from './schema';

/** A trusted device, as the API describes it. */
export type Device = components['schemas']['Device'];

const DEVICES_KEY: readonly string[] = ['devices'];
const UNAVAILABLE: string = 'La liste des appareils est indisponible. Réessayez dans un instant.';
const CUT_FAILED: string = 'Impossible de couper cet appareil. Réessayez dans un instant.';

/** Reads GET /api/v1/devices; any refusal throws the contract's invitation to try again (a 401 has already sent the user to sign-in). */
export async function readDevices(): Promise<Device[]> {
  const result = await api.GET('/api/v1/devices');
  if (!result.response.ok || !result.data) throw new Error(UNAVAILABLE);
  return result.data;
}

/** Cuts a device: it is signed out at its next request. A refusal throws the server's own sentence when it sent one. */
export async function revokeDevice(_id: string): Promise<undefined> {
  const result = await api.DELETE('/api/v1/devices/{id}', { params: { path: { id: _id }, header: CSRF_HEADER } });
  if (!result.response.ok) throw new Error(result.error?.title ?? CUT_FAILED);
  return undefined;
}

/** The trusted devices of the owner; never retried, the page offers its own « Réessayer ». */
export function useDevices(): UseQueryResult<Device[]> {
  return useQuery<Device[]>({ queryKey: DEVICES_KEY, queryFn: readDevices, retry: false });
}

/**
 * Mutation behind « Couper »: waits for the server (a cut is a logged security action, nothing is shown that it has not confirmed),
 * then reads the list again, whatever the outcome, so a device already gone disappears too.
 * Cutting the current device is the exception: its own session is over, so nothing is read again, the page signs out.
 */
export function useRevokeDevice(): UseMutationResult<undefined, Error, Device> {
  const client: QueryClient = useQueryClient();
  return useMutation<undefined, Error, Device>({
    mutationFn: (_device: Device): Promise<undefined> => revokeDevice(_device.id),
    onSettled: (_data, _error, _device): Promise<void> | undefined =>
      _device.isCurrent && !_error ? undefined : client.invalidateQueries({ queryKey: DEVICES_KEY }),
  });
}
