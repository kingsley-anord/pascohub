import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';

import { getMenuItems } from './accountMenuItems';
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

it('has the five links in the bottom bar, and guests go to log in for Profile', () => {
  expect(readLinks(render(BottomNav, '/'))).toEqual([
    ['Home', '/', true],
    ['Search', '/search', false],
    ['Upload', '/upload', false],
    ['Leaders', '/leaderboard', false],
    ['Profile', '/profile', false], // asks for a login (RequireAuth), then opens their own page
  ]);
});

it.each([
  ['/search?school=ug', ['Search']],
  ['/leaderboard', ['Leaders']],
  ['/u/kofi_codes', ['Profile']],
  ['/u/someone_else', []],
  ['/papers/p1', []],
])('at %s marks %j as the page you are on', (address, expected) => {
  const active = readLinks(render(BottomNav, address, KOFI)).filter(([, , isActive]) => isActive);
  expect(active.map(([label]) => label)).toEqual(expected);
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

it('has the account menu on the right: a letter for a signed-in person, a person icon for guests', () => {
  const readMenu = (session) => render(Header, '/search', session).match(/<button[^>]*aria-haspopup="menu".*?<\/button>/)[0];
  expect(readMenu(KOFI)).toMatch(/>K<\/span>.*Account menu/);
  expect(readMenu(GUEST)).toMatch(/<svg.*Account menu/);
});

it('has the right rows in the account menu', () => {
  const labels = (options) => getMenuItems(options).map(({ label }) => label);
  const { user } = KOFI;
  expect(labels({ user, isInstalled: false })).toEqual(['My profile', 'About', 'Install app', 'Share app', 'Log out']);
  expect(labels({ isInstalled: false })).toEqual(['Log in', 'About', 'Install app', 'Share app']);
  expect(labels({ user, isInstalled: true })).not.toContain('Install app');
  expect(getMenuItems({ user })[0].to).toBe('/u/kofi_codes');
});
