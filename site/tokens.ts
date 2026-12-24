/** Reads and rewrites tokens.css as text, so comments and order survive an edit. */
export interface Token {
  name: string;
  group: string;
  value: string;
  /** Set for colors: the light and dark hex values. */
  color?: { light: string; dark: string };
}

const COLOR = /^light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)$/i;

export function parseTokens(css: string): Token[] {
  const tokens: Token[] = [];
  let group = '';
  for (const line of css.split('\n')) {
    const heading = line.match(/^\s+\/\* (.+) \*\/$/);
    if (heading?.[1]) group = heading[1];
    const token = line.match(/^\s+(--pr-[\w-]+): (.+);$/);
    if (!token?.[1] || !token[2]) continue;
    const color = token[2].match(COLOR);
    tokens.push({
      name: token[1],
      group,
      value: token[2],
      ...(color?.[1] && color[2] ? { color: { light: color[1], dark: color[2] } } : {}),
    });
  }
  return tokens;
}

/** Applies edits to the file. Throws on unknown names and on values that could break out of the declaration. */
export function writeTokens(css: string, edits: Record<string, string>): string {
  const known = new Set(parseTokens(css).map((token) => token.name));
  let next = css;
  for (const [name, value] of Object.entries(edits)) {
    if (!known.has(name)) throw new Error(`Unknown token: ${name}`);
    if (typeof value !== 'string' || !value.trim() || /[;{}\n]|\/\*|\*\//.test(value)) throw new Error(`Invalid value for ${name}`);
    next = next.replace(new RegExp(`^(\\s+${name}: ).+;$`, 'm'), (_, start: string) => `${start}${value.trim()};`);
  }
  return next;
}
