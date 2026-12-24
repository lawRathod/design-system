import { expect, test } from 'bun:test';
import { Glob } from 'bun';
import { catalog } from '../site/catalog.js';
import { parseTokens, writeTokens } from '../site/tokens.js';
import { accepts } from '../src/accept.js';

const css = await Bun.file('src/css/tokens.css').text();
const tokens = parseTokens(css);

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const mix = (top: Rgb, under: Rgb, amount: number) => top.map((value, i) => value * amount + (under[i] ?? 0) * (1 - amount)) as Rgb;
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};
const color = (name: string, theme: 'light' | 'dark') => {
  const found = tokens.find((token) => token.name === `--pr-${name}`)?.color;
  if (!found) throw new Error(`No color token: ${name}`);
  return rgb(found[theme]);
};

for (const theme of ['light', 'dark'] as const) {
  test(`${theme}: text stays readable (WCAG AA)`, () => {
    for (const text of ['text', 'text-soft', 'text-muted']) {
      for (const surface of ['bg', 'surface', 'raised', 'sunken']) {
        expect(contrast(color(text, theme), color(surface, theme)), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    // Badges put a tone on a 7% tint of itself.
    for (const tone of ['text-muted', 'accent', 'success', 'warning', 'danger']) {
      const tint = mix(color(tone, theme), color('raised', theme), 0.07);
      expect(contrast(color(tone, theme), tint), `${tone} badge`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test('every class and element is shown in the catalog', async () => {
  const shown = JSON.stringify(catalog);
  const internal = new Set(['pr-container', 'pr-hidden-visually', 'pr-toaster']);
  const names = new Set<string>();
  for await (const file of new Glob('src/css/*.css').scan('.')) {
    for (const [, name] of (await Bun.file(file).text()).matchAll(/\.(pr-[a-z]+(?:-[a-z]+)*)/g)) if (name) names.add(name);
  }
  for await (const file of new Glob('src/elements/*.ts').scan('.')) {
    for (const [, name] of (await Bun.file(file).text()).matchAll(/define\('(pr-[\w-]+)'/g)) if (name) names.add(name);
  }
  expect(names.size).toBeGreaterThan(30);
  expect([...names].filter((name) => !internal.has(name) && !shown.includes(name))).toEqual([]);
});

test('writeTokens changes only what was asked', () => {
  const next = writeTokens(css, { '--pr-radius': '10px' });
  expect(next).toBe(css.replace('--pr-radius: 8px;', '--pr-radius: 10px;'));
  expect(() => writeTokens(css, { '--pr-nope': '1px' })).toThrow('Unknown token');
  expect(() => writeTokens(css, { '--pr-radius': '1px; } body { display: none' })).toThrow('Invalid value');
});

test('accepts follows the <input accept> rules', () => {
  const png = { name: 'Cat.PNG', type: 'image/png' };
  expect(accepts(png, 'image/*')).toBe(true);
  expect(accepts(png, 'video/*, .png')).toBe(true);
  expect(accepts(png, 'image/jpeg')).toBe(false);
  expect(accepts(png, '')).toBe(true);
});
