import { useState, type JSX } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useDevices, useRevokeDevice, type Device } from '../api/devices';
import { DEVICE_COLUMNS } from '../components/deviceColumns';
import { ManagementScreen } from '../components/ManagementScreen/ManagementScreen';

const LOGIN_PATH: string = '/Login';
const NOTE: string = 'Ces appareils restent connectés. Couper un appareil le déconnecte à sa requête suivante.';
const EMPTY: string = 'Aucun appareil de confiance. Cochez « Rester connecté sur cet appareil » à la prochaine connexion pour en ajouter un.';

/** « Appareils de confiance »: the devices that stay signed in, each one cuttable; cutting the current one ends the session. */
export function DevicesPage(): JSX.Element {
  const devices = useDevices();
  const { cut, error } = useCut();
  return (
    <ManagementScreen title="Appareils de confiance" note={NOTE} caption="Appareils de confiance" columns={DEVICE_COLUMNS}
      rows={devices.data} rowKey={(_d: Device) => _d.id} rowLabel={(_d: Device) => _d.label} empty={EMPTY}
      error={devices.error?.message ?? null} onRetry={(): void => void devices.refetch()} actionError={error} pending={cut.isPending}
      capabilities={{ delete: { label: 'Couper', consequence: 'Couper cet appareil vous déconnecte.', confirmWhen: (_d: Device) => _d.isCurrent, onDelete: cut.mutate } }} />
  );
}

/** Cutting, with what follows: the current device ends the session (cache emptied, back to sign-in), another one only refreshes the list. */
function useCut(): { cut: { mutate: (_device: Device) => void; isPending: boolean }; error: string | null } {
  const navigate = useNavigate();
  const client: QueryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const revoke = useRevokeDevice();
  const mutate = (_device: Device): void => {
    setError(null);
    revoke.mutate(_device, {
      onSuccess: (): void => {
        if (!_device.isCurrent) return;
        client.clear();
        void navigate(LOGIN_PATH);
      },
      onError: (_e: Error): void => setError(_e.message),
    });
  };
  return { cut: { mutate, isPending: revoke.isPending }, error };
}
