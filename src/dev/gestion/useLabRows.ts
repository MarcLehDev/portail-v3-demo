import { useState, type Dispatch, type SetStateAction } from 'react';

/** The limit cases a fake service can produce, as the real one will one day. */
export type Scenario = 'normal' | 'empty' | 'loading' | 'error' | 'long' | 'expired';

/** What every variant of the lab receives: the case in force, and how to leave it. */
export interface VariantProps {
  scenario: Scenario;
  onScenario: (_scenario: Scenario) => void;
}

/** What a fake service gives a screen: the rows (undefined while loading), the error, and how to read again. */
export interface LabRows<T> {
  rows: T[] | undefined;
  error: string | null;
  retry: () => void;
  /** The rows the fake holds, whatever the case: what a screen edits. */
  setRows: Dispatch<SetStateAction<T[]>>;
}

const ERRORS: Partial<Record<Scenario, string>> = {
  error: 'La liste est indisponible. Réessayez dans un instant.',
  expired: 'Votre session a expiré. Reconnectez-vous.',
};

let counter: number = 0;

/** A new identifier for a row added in the lab. */
export function newId(): string {
  counter += 1;
  return `essai-${counter}`;
}

function shown<T>(_rows: T[], _scenario: Scenario, _stretch: ((_row: T) => T) | undefined): T[] | undefined {
  if (_scenario === 'loading' || ERRORS[_scenario]) return undefined;
  if (_scenario === 'empty') return [];
  return _scenario === 'long' && _stretch ? _rows.map((_r: T, _i: number) => (_i === 0 ? _stretch(_r) : _r)) : _rows;
}

/**
 * A fake service for one variant: the rows it holds, shown according to the case in force (empty, still loading, network
 * error, expired session, a very long text). « Réessayer » brings the normal case back. No network call is made.
 */
export function useLabRows<T>(_seed: T[], _props: VariantProps, _stretch?: (_row: T) => T): LabRows<T> {
  const [held, setRows] = useState<T[]>(_seed);
  return {
    rows: shown(held, _props.scenario, _stretch),
    error: ERRORS[_props.scenario] ?? null,
    retry: (): void => _props.onScenario('normal'),
    setRows,
  };
}
