// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** « No class without a rule »: every class the screens use must have a rule in a sheet that main.tsx loads. */
const SRC: string = fileURLToPath(new URL('../', import.meta.url));
const CLASS_NAME: RegExp = /^[a-z][\w-]*\*?$/;

function read(_path: string): string {
  return readFileSync(_path, 'utf8');
}

/** The classes that have a rule in the sheets imported by main.tsx. */
function classesWithRule(): Set<string> {
  const sheets: string[] = [...read(SRC + 'main.tsx').matchAll(/import '\.\/styles\/([\w-]+\.css)'/g)].map((_m) => _m[1] ?? '');
  const found = new Set<string>();
  for (const sheet of sheets) {
    const css: string = read(SRC + 'styles/' + sheet).replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
    for (const match of css.matchAll(/\.([a-zA-Z_][\w-]*)/g)) found.add(match[1] ?? '');
  }
  return found;
}

/** The text of the className attribute that starts at `_from`: a quoted string, or the braces' content. */
function attributeAt(_source: string, _from: number): string {
  if (_source[_from] === '"') return _source.slice(_from, _source.indexOf('"', _from + 1) + 1);
  let depth = 0;
  for (let i: number = _from; i < _source.length; i++) {
    depth += _source[i] === '{' ? 1 : _source[i] === '}' ? -1 : 0;
    if (depth === 0) return _source.slice(_from + 1, i);
  }
  return '';
}

/** `className={name}`: what the file assigns to `name`, since its literals are the classes. */
function valueOfVariable(_source: string, _name: string): string {
  const declaration: RegExpMatchArray | null = _source.match(new RegExp(`(?:const|let)\\s+${_name}\\b[^=]*=([\\s\\S]*?);`));
  return declaration?.[1] ?? '';
}

function tokensOf(_expression: string): string[] {
  const texts: string[] = [..._expression.matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)].map((_m) => _m[1] ?? _m[2] ?? _m[3] ?? '');
  const inner: string[] = texts.flatMap((_t) => [..._t.matchAll(/'([^']*)'/g)].map((_m) => _m[1] ?? ''));
  const all: string[] = [...texts, ...inner].map((_t) => _t.replace(/\$\{[^}]*\}/g, '*'));
  return all.flatMap((_t) => _t.split(/\s+/)).filter((_t) => CLASS_NAME.test(_t));
}

function classesUsedIn(_source: string): string[] {
  const tokens: string[] = [];
  for (const match of _source.matchAll(/className=/g)) {
    const expression: string = attributeAt(_source, match.index + match[0].length);
    const name: string | undefined = expression.trim().match(/^[A-Za-z_]\w*$/)?.[0];
    tokens.push(...tokensOf(name ? valueOfVariable(_source, name) : expression));
  }
  return tokens;
}

function screens(): string[] {
  return (readdirSync(SRC, { recursive: true }) as string[]).filter((_f) => /\.tsx$/.test(_f) && !/\.test\.tsx$|[\\/]test[\\/]|[\\/]dev[\\/]|^demo[\\/]/.test(_f));
}

function hasRule(_token: string, _known: Set<string>): boolean {
  if (!_token.endsWith('*')) return _known.has(_token);
  return [..._known].some((_c) => _c.startsWith(_token.slice(0, -1)));
}

describe('class names of the screens', () => {
  it('all have a rule in a loaded sheet', () => {
    const known: Set<string> = classesWithRule();
    const missing: string[] = [];
    for (const file of screens()) {
      for (const token of classesUsedIn(read(SRC + file))) if (!hasRule(token, known)) missing.push(`${file}: ${token}`);
    }
    expect(missing).toEqual([]);
  });

  it('reads the classes of a static, a template and a variable className', () => {
    const source = 'className="a b" className={`c d-${x}`} className={k} const k: string = [\'e\', y && \'f\'].join(\' \');';
    expect(classesUsedIn(source)).toEqual(['a', 'b', 'c', 'd-*', 'e', 'f']);
  });
});
