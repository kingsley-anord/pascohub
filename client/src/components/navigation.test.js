import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';
import { useIsInstalled } from '@/lib/installApp';

import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { MoreMenu } from './MoreMenu';

vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('@/lib/installApp', () => ({ askToInstall: vi.fn(), useIsInstalled: vi.fn(() => false) }));
// An open menu, drawn in place.
vi.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: 'div',
  DropdownMenuTrigger: ({ children }) => createElement('button', null, children),
  DropdownMenuContent: ({ children }) => createElement('ul', null, children),
  DropdownMenuItem: ({ children }) => createElement('li', null, children),
}));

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
    ['Log in', '/login', false],
    ['About', '/about', false], // in the menu
  ]);
});

it('has the same three rows behind the three dots for everyone', () => {
  for (const session of [GUEST, KOFI, { status: 'restoring' }]) {
    const html = render(MoreMenu, '/', session);
    expect(html).toMatch(/<button[^>]*>.*More options.*<\/button>/);
    expect(html.match(/<li>.*?<\/li>/g).map((row) => row.replace(/<[^>]+>/g, ''))).toEqual(['About', 'Install app', 'Share app']);
  }
  expect(readLinks(render(MoreMenu, '/'))).toEqual([['About', '/about', false]]);
});

it('leaves out Install app once it is installed', () => {
  useIsInstalled.mockReturnValueOnce(true);
  expect(render(MoreMenu, '/')).not.toContain('Install app');
});

it('has one account link on wide screens: your own page, or log in for guests', () => {
  const lastLink = (session) => readLinks(render(Header, '/search', session)).findLast(([, to]) => to !== '/about');
  expect(lastLink(KOFI)).toEqual(['kofi_codes', '/u/kofi_codes', false]);
  expect(lastLink(GUEST)).toEqual(['Log in', '/login', false]);
  expect(render(Header, '/search', KOFI)).not.toContain('Log out'); // it is on the profile page
});
