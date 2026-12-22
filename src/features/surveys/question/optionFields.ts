/** A closed choice needs two options: the list never shows fewer fields than that. */
export const MIN_OPTION_FIELDS: number = 2;

/** The list with one more empty field at the end. */
export function addOptionField(_options: string[]): string[] {
  return [..._options, ''];
}

/** True when a field can be removed without going under the minimum. */
export function canRemoveOptionField(_count: number): boolean {
  return _count > MIN_OPTION_FIELDS;
}

/** The list without the field at `_index`; unchanged when it is already at the minimum. */
export function removeOptionField(_options: string[], _index: number): string[] {
  return canRemoveOptionField(_options.length) ? _options.filter((_option: string, index: number): boolean => index !== _index) : _options;
}

/** The list with the text of one field replaced. */
export function setOptionField(_options: string[], _index: number, _value: string): string[] {
  return _options.map((_option: string, index: number): string => (index === _index ? _value : _option));
}

/** The list padded with empty fields up to the minimum, so a closed choice always shows two fields. */
export function withMinOptionFields(_options: string[]): string[] {
  const missing: number = Math.max(0, MIN_OPTION_FIELDS - _options.length);
  return [..._options, ...Array.from({ length: missing }, (): string => '')];
}
