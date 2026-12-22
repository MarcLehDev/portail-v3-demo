import type { ChangeEvent, JSX } from 'react';
import type { SheetErrors, SheetField, SheetValues } from './sheetTypes';

interface SheetFieldsProps {
  fields: SheetField[];
  values: SheetValues;
  errors: SheetErrors;
  onChange: (_name: string, _value: string) => void;
  /** Prefix of the ids of the controls and of their errors, so that two sheets on a page never share an id. */
  idPrefix: string;
}

interface ControlProps {
  field: SheetField;
  id: string;
  value: string;
  describedBy: string | undefined;
  invalid: boolean;
  onChange: (_name: string, _value: string) => void;
}

type ControlEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

function Control({ field, id, value, describedBy, invalid, onChange }: ControlProps): JSX.Element {
  const common = {
    id, value, 'aria-describedby': describedBy, 'aria-invalid': invalid ? true : undefined,
    onChange: (_e: ControlEvent): void => onChange(field.name, _e.target.value),
  };
  if (field.kind === 'textarea') return <textarea {...common} rows={4} />;
  if (field.kind === 'select') {
    return <select {...common}>{(field.options ?? []).map((_o) => <option key={_o.value} value={_o.value}>{_o.label}</option>)}</select>;
  }
  if (field.kind === 'datetime') return <input {...common} type="datetime-local" />;
  return <input {...common} type="text" size={field.size} className={field.size === undefined ? 'champ-pleine' : undefined} />;
}

function FieldRow({ field, props }: { field: SheetField; props: SheetFieldsProps }): JSX.Element {
  const id: string = `${props.idPrefix}-${field.name}`;
  const error: string | undefined = props.errors[field.name];
  return (
    <div className="champ">
      <label htmlFor={id}>
        {field.label}
        {field.required ? <><span className="sr-only"> (obligatoire)</span><span className="requis" aria-hidden="true"> *</span></> : null}
      </label>
      <Control field={field} id={id} value={props.values[field.name] ?? ''} describedBy={error ? `${id}-erreur` : undefined} invalid={error !== undefined} onChange={props.onChange} />
      {error ? <small id={`${id}-erreur`} className="erreur-champ" role="alert">{error}</small> : null}
    </div>
  );
}

/** The declared fields of a sheet: a label tied to each control, and the error of a field tied to it and announced. */
export function SheetFields(props: SheetFieldsProps): JSX.Element {
  return <div className="grille-champs">{props.fields.map((_f: SheetField) => <FieldRow key={_f.name} field={_f} props={props} />)}</div>;
}
