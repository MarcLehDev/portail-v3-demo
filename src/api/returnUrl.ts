const ROOT: string = '/';

/** True for a path of this site only: one leading slash, no scheme, no second slash or backslash that a browser reads as another host. */
export function isLocalPath(_value: string | null | undefined): _value is string {
  if (!_value || !_value.startsWith('/')) return false;
  if (_value.startsWith('//') || _value.startsWith('/\\')) return false;
  return ![..._value].some((_char: string) => _char === '\\' || _char.charCodeAt(0) < 32);
}

/** The address a sign-in may send the user back to: the value when it is a local path, the home page otherwise. */
export function safeReturnUrl(_value: string | null | undefined): string {
  return isLocalPath(_value) ? _value : ROOT;
}

/** The sign-in address that brings the user back to `_currentPath` afterwards; the path is encoded. */
export function loginUrl(_currentPath: string): string {
  return `/Login?ReturnUrl=${encodeURIComponent(safeReturnUrl(_currentPath))}`;
}
