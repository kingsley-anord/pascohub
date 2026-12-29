import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, expect, it, vi } from 'vitest';

import tailwind, { palette } from '../../tailwind.config.js';
import { themeTags } from '../../theme-tags.js';

let stored;
let page;
let onStorage;

/** A page with the tags of the real one. */
function openPage() {
  const colours = themeTags()
    .filter(({ tag }) => tag === 'meta')
    .map(({ attrs }) => ({
      content: attrs.content,
      dataset: { device: attrs['data-device'], light: attrs['data-light'], dark: attrs['data-dark'] },
    }));
  const scheme = { content: 'light dark' };
  page = { root: { dataset: {} }, scheme, colours };
  vi.stubGlobal('document', {
    documentElement: page.root,
    querySelector: () => scheme,
    querySelectorAll: () => colours,
  });
}

const seen = () => [page.root.dataset.theme, page.scheme.content, ...page.colours.map(({ content }) => content)];
const LIGHT = palette.light.bar;
const DARK = palette.dark.bar;

/** Runs the script that is inside the page, as the browser does before it draws anything. */
const runPageScript = () => new Function(themeTags().find(({ tag }) => tag === 'script').children)();

async function load() {
  vi.resetModules();
  const theme = await import('./theme.js');
  theme.watchTheme();
  return theme;
}

beforeEach(() => {
  stored = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: (key) => stored.delete(key),
  });
  vi.stubGlobal('window', { addEventListener: (_, listener) => (onStorage = listener) });
  openPage();
});

it('is the same as the device until someone chooses', async () => {
  const { getTheme } = await load();
  expect(getTheme()).toBe('device');
  runPageScript();
  expect(seen()).toEqual([undefined, 'light dark', LIGHT, DARK]);
});

it.each([
  ['light', LIGHT],
  ['dark', DARK],
])('shows %s at once, and before the first paint next time', async (choice, bar) => {
  const { setTheme } = await load();
  setTheme(choice);
  expect(seen()).toEqual([choice, choice, bar, bar]);

  openPage(); // the app is closed and opened again
  runPageScript();
  expect(seen()).toEqual([choice, choice, bar, bar]);
  expect((await load()).getTheme()).toBe(choice);
});

it('goes back to the device', async () => {
  const { getTheme, setTheme } = await load();
  setTheme('dark');
  setTheme('device');
  expect(getTheme()).toBe('device');
  expect(seen()).toEqual([undefined, 'light dark', LIGHT, DARK]);
  expect(stored.size).toBe(0);
});

it('follows a choice made in another tab', async () => {
  const { getTheme, setTheme } = await load();
  setTheme('light');
  stored.set('pascohub_theme', 'dark');
  onStorage({ key: 'pascohub_theme' });
  expect(getTheme()).toBe('dark');
  expect(seen()[0]).toBe('dark');
});

it('treats a broken value as the device, and still works when storage is blocked', async () => {
  stored.set('pascohub_theme', 'purple');
  expect((await load()).getTheme()).toBe('device');

  const blocked = () => {
    throw new Error('blocked');
  };
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
  expect(runPageScript).not.toThrow();
  const { getTheme, setTheme } = await load();
  setTheme('dark');
  expect(getTheme()).toBe('dark');
});

it('gives every dark colour to the choice as well as to the device', () => {
  const addBase = vi.fn();
  tailwind.plugins[0]({ addBase });
  const [rules] = addBase.mock.calls[0];
  const dark = rules[':root[data-theme="dark"]'];
  expect(dark).toMatchObject({ 'color-scheme': 'dark', '--c-bar': DARK });
  expect(rules['@media (prefers-color-scheme: dark)']).toEqual({ ':root:not([data-theme="light"])': dark });
});

it('has no style that only looks at the device', () => {
  const folder = new URL('../', import.meta.url);
  const files = readdirSync(folder, { recursive: true }).filter((file) => /\.(css|jsx?)$/.test(file) && !file.endsWith('.test.js'));
  const matches = files.filter((file) => readFileSync(new URL(file, folder), 'utf8').includes('prefers-color-scheme'));
  expect(matches).toEqual(['index.css']);
  // Only in the `dark` variant, which looks at the choice too.
  expect(readFileSync(new URL('index.css', folder), 'utf8').match(/prefers-color-scheme/g)).toHaveLength(1);
});
