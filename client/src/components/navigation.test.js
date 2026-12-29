import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';
import { HomeTop } from '@/features/home/HomeTop';

import { getMenuItems, THEMES } from './accountMenuItems';
import { BottomNav } from './BottomNav';
import { Header } from './Header';

vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));

const GUEST = { status: 'guest' };
const KOFI = { status: 'user', user: { nickname: 'kofi_codes' } };

function render(component, address, session = GUEST) {
  useSession.mockReturnValue(session);
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [address] }, createElement(component)));
}

/** The links in the order they show, as [text, address, whether it is the page you are on]. */
const readLinks = (html) =>
  [...html.matchAll(/<a ([^>]*)>(.*?)<\/a>/g)].map(([, attributes, content]) => [
    content.replace(/<[^>]+>/g, ''),
    attributes.match(/href="([^"]*)"/)[1],
    attributes.includes('aria-current="page"'),
  ]);

it.each([[GUEST], [KOFI]])('has the same four links in the bottom bar for everyone (%#)', (session) => {
  expect(readLinks(render(BottomNav, '/', session))).toEqual([
    ['Home', '/', true],
    ['Search', '/search', false],
    ['Upload', '/upload', false],
    ['Leaders', '/leaderboard', false],
  ]);
});

it.each([
  ['/search?school=ug', ['Search']],
  ['/leaderboard', ['Leaders']],
  ['/upload', ['Upload']],
  ['/u/kofi_codes', []],
  ['/papers/p1', []],
])('at %s marks %j as the page you are on', (address, expected) => {
  const active = readLinks(render(BottomNav, address, KOFI)).filter(([, , isActive]) => isActive);
  expect(active.map(([label]) => label)).toEqual(expected);
});

it.each([
  ['/', 'Home'],
  ['/search?school=ug', 'Search'],
  ['/upload', 'Upload'],
  ['/leaderboard', 'Leaders'],
  ['/about', ''],
  ['/books', ''],
  ['/papers/p1', ''],
  ['/u/kofi_codes', ''],
  ['/login?next=%2Fupload', ''],
])("at %s shows '%s' in the middle of the phone's top bar, only to look at", (address, name) => {
  for (const component of [Header, HomeTop]) {
    const html = render(component, address, KOFI);
    expect(html.match(/<p aria-hidden="true"[^>]*md:hidden[^>]*>(.*?)<\/p>/)[1]).toBe(name);
  }
  expect(render(Header, address, KOFI)).not.toMatch(/<h\d/); // the page has its own heading
});

it('shows the icon and the name in the header, next to the links', () => {
  const html = render(Header, '/search');
  expect(html).toContain('src="/icon.svg"');
  expect(readLinks(html)).toEqual([
    ['PascoBooks', '/', false],
    ['Search', '/search', true],
    ['Upload', '/upload', false],
    ['Leaderboard', '/leaderboard', false],
  ]);
});

it('has the account menu on the right, with the same person icon for everyone', () => {
  const readMenu = (session) => render(Header, '/search', session).match(/<button[^>]*aria-haspopup="menu".*?<\/button>/)[0];
  const readIcon = (session) => readMenu(session).match(/<svg.*<\/svg>/)[0];
  expect(readIcon(KOFI)).toBe(readIcon(GUEST));
  expect(readMenu(KOFI).replace(/<[^>]+>/g, '')).toBe('Account menu'); // no letter
});

it('has the right rows in the account menu', () => {
  const labels = (options) => getMenuItems(options).map(({ label }) => label);
  const { user } = KOFI;
  expect(labels({ user, isInstalled: false })).toEqual(['My profile', 'About', 'Install app', 'Share app']);
  expect(labels({ isInstalled: false })).toEqual(['Log in', 'About', 'Install app', 'Share app']);
  expect(labels({ user, isInstalled: true })).not.toContain('Install app');
  expect(THEMES.map(({ label }) => label)).toEqual(['Light', 'Dark', 'Same as device']);
  expect(getMenuItems({ user })[0].to).toBe('/u/kofi_codes');
  expect(getMenuItems({})[0].to).toBe('/login');
});
