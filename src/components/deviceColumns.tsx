import type { JSX } from 'react';
import type { Device } from '../api/devices';
import type { Column } from './ManagementTable/ManagementTable';

const DATE_FORMAT: Intl.DateTimeFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

function toTime(_from: string): number {
  return new Date(_from).getTime();
}

function formatted(_iso: string): string {
  return DATE_FORMAT.format(new Date(_iso));
}

function Label({ device }: { device: Device }): JSX.Element {
  return (
    <>
      {device.label}
      {device.isCurrent ? <span className="badge">Cet appareil</span> : null}
    </>
  );
}

/** Columns of the table of trusted devices; the cut action comes from the screen's capabilities, not from a column. */
export const DEVICE_COLUMNS: Column<Device>[] = [
  { id: 'label', header: 'Appareil', className: 'principal', sortValue: (_d: Device) => _d.label, cell: (_d: Device) => <Label device={_d} /> },
  { id: 'added', header: 'Ajouté', className: 'date', sortValue: (_d: Device) => toTime(_d.addedAt), cell: (_d: Device) => formatted(_d.addedAt) },
  { id: 'activity', header: 'Dernière activité', className: 'date', sortValue: (_d: Device) => toTime(_d.lastActivityAt), cell: (_d: Device) => formatted(_d.lastActivityAt) },
  { id: 'ends', header: 'Fin', className: 'date', sortValue: (_d: Device) => toTime(_d.endsAt), cell: (_d: Device) => formatted(_d.endsAt) },
];
