import type { JSX } from 'react';

interface GroupHeaderProps {
  /** Id of the header: the group takes it as its name for assistive technology. */
  id: string;
  title: string;
  count: number;
  /** Singular and plural of what the rows are (« adresse », « adresses »). */
  unit: [string, string];
  columnCount: number;
}

/** The title line of a group of rows: its name, and how many rows it holds. */
export function GroupHeader({ id, title, count, unit, columnCount }: GroupHeaderProps): JSX.Element {
  return (
    <tr>
      <th scope="rowgroup" id={id} colSpan={columnCount} className="groupe">
        <span className="groupe-contenu">
          <span>{title}</span>
          <span className="groupe-info">{count} {count > 1 ? unit[1] : unit[0]}</span>
        </span>
      </th>
    </tr>
  );
}
