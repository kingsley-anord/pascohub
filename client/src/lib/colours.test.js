import { expect, it } from 'vitest';

import { pwa } from '../../pwa.config.js';
import { badges, palette } from '../../tailwind.config.js';

const WHITE = '#FFFFFF';
const TEXT = 4.5; // WCAG AA for text
const SHAPE = 3; // for icons and the borders of fields

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one, other) {
  const [lighter, darker] = [luminance(one), luminance(other)].toSorted((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/** `cover` over `under`, as see-through glass shows them. */
function mix(cover, under, share) {
  const part = (hex, start) => parseInt(hex.slice(start, start + 2), 16);
  const parts = [1, 3, 5].map((start) => Math.round(part(cover, start) * share + part(under, start) * (1 - share)));
  return `#${parts.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

const SURFACES = ['gray-50', 'card', 'field', 'popover'];
const PAIRS = [
  ...['gray-500', 'gray-600', 'gray-700', 'gray-800', 'gray-900', 'brand', 'brand-strong', 'success', 'warning', 'error'].flatMap(
    (text) => SURFACES.map((surface) => [text, surface, TEXT]),
  ),
  ...['accent', 'gray-400'].flatMap((shape) => SURFACES.map((surface) => [shape, surface, SHAPE])),
  ...['gray-600', 'gray-900', 'brand'].map((text) => [text, 'primary-soft', TEXT]),
  ...['gray-500', 'gray-600', 'gray-700', 'gray-800', 'brand'].map((text) => [text, 'gray-100', TEXT]),
  ['brand', 'gray-200', TEXT],
  ...['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'].flatMap((name) =>
    SURFACES.map((surface) => [`rainbow-${name}`, surface, SHAPE]),
  ),
];

it.each(['light', 'dark'])('has readable colours in %s mode', (mode) => {
  const colours = palette[mode];
  const tooLow = PAIRS.map(([front, back, least]) => ({ front, back, least, is: contrast(colours[front], colours[back]) }));
  for (const back of ['bar', 'bar-end', 'primary', 'primary-dark']) {
    tooLow.push({ front: 'white', back, least: TEXT, is: contrast(WHITE, colours[back]) });
  }
  expect(tooLow.filter(({ is, least }) => is < least)).toEqual([]);
});

it('has readable white text on every school badge', () => {
  for (const colour of Object.values(badges)) expect(contrast(WHITE, colour)).toBeGreaterThanOrEqual(TEXT);
});

it('has a sage page in light mode, also behind the installed app while it opens', () => {
  const { light } = palette;
  expect(light['gray-50']).toBe('#E0E9E4');
  expect([light.card, light.field, light.popover, light.glass]).toEqual(Array(4).fill('#EFF4F1'));
  expect(pwa.manifest).toMatchObject({ background_color: light['gray-50'], theme_color: light.bar });
});

// The shares are the ones in `page-pattern`, in index.css.
it.each([
  ['light', 0.45],
  ['dark', 0.03],
])('keeps everything readable over the drawings behind the page in %s mode', (mode, share) => {
  const colours = palette[mode];
  const drawing = mix(WHITE, colours['gray-50'], share);
  const onPage = PAIRS.filter(([, back]) => back === 'gray-50').map(([front, , least]) => [front, least, contrast(colours[front], drawing)]);
  expect(onPage.length).toBeGreaterThan(10);
  expect(onPage.filter(([, least, is]) => is < least)).toEqual([]);
});

// The shares are the ones in `glass`, in index.css.
it.each([
  ['light', 0.65, '#000000'],
  ['dark', 0.8, WHITE],
])('keeps the bottom bar readable in %s mode over the worst background', (mode, share, under) => {
  const glass = mix(palette[mode].glass, under, share);
  for (const text of ['gray-800', 'brand-strong']) {
    expect(contrast(palette[mode][text], glass)).toBeGreaterThanOrEqual(TEXT);
  }
});
