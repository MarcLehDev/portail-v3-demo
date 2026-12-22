import type { JSX, ReactNode } from 'react';

interface FieldProps {
  id: string;
  label: string;
  error: string | undefined;
  required?: boolean;
  children: ReactNode;
}

/** A label tied to its control, the required mark right after the label, and the error of the field announced under it. */
export function Field({ id, label, error, required, children }: FieldProps): JSX.Element {
  return (
    <div className="champ">
      <label htmlFor={id}>
        {label}
        {required ? <span className="requis" aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {error ? <small id={`${id}-erreur`} className="erreur-champ" role="alert">{error}</small> : null}
    </div>
  );
}

/** The attributes that tie a control to its error message. */
export function describeField(_id: string, _error: string | undefined): { 'aria-describedby'?: string; 'aria-invalid'?: true } {
  return _error ? { 'aria-describedby': `${_id}-erreur`, 'aria-invalid': true } : {};
}