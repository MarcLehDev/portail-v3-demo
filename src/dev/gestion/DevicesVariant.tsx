import type { JSX } from 'react';
import type { Device } from '../../api/devices';
import { DEVICE_COLUMNS } from '../../components/deviceColumns';
import { ManagementScreen } from '../../components/ManagementScreen/ManagementScreen';
import { useLabRows, type VariantProps } from './useLabRows';

const DEVICES: Device[] = [
  { id: 'd1', label: 'Chrome sur Windows', addedAt: '2026-12-09T16:54:00Z', lastActivityAt: '2026-12-14T08:16:00Z', endsAt: '2027-01-08T18:16:00Z', isCurrent: true },
  { id: 'd2', label: 'Firefox sur Linux', addedAt: '2026-12-01T10:00:00Z', lastActivityAt: '2026-12-12T18:16:00Z', endsAt: '2026-12-31T10:00:00Z', isCurrent: false },
  { id: 'd3', label: 'Chrome sur Android', addedAt: '2026-12-05T09:30:00Z', lastActivityAt: '2026-12-13T20:05:00Z', endsAt: '2027-01-04T09:30:00Z', isCurrent: false },
];

const stretch = (_d: Device): Device => ({ ..._d, label: `${_d.label} ${'avec un nom d’appareil vraiment très long '.repeat(6)}` });

/** Appareils de confiance: deletion named « Couper », confirmed only for the current device. */
export function DevicesVariant(_props: VariantProps): JSX.Element {
  const lab = useLabRows<Device>(DEVICES, _props, stretch);
  const cut = (_d: Device): void => lab.setRows((_rows: Device[]) => _rows.filter((_r: Device) => _r.id !== _d.id));
  return (
    <ManagementScreen title="Appareils de confiance" caption="Appareils de confiance (essai)" columns={DEVICE_COLUMNS} rows={lab.rows}
      rowKey={(_d: Device) => _d.id} rowLabel={(_d: Device) => _d.label} empty="Aucun appareil de confiance." error={lab.error} onRetry={lab.retry}
      capabilities={{ delete: { label: 'Couper', consequence: 'Couper cet appareil vous déconnecte.', confirmWhen: (_d: Device) => _d.isCurrent, onDelete: cut } }} />
  );
}
