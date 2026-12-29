import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';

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
    ['Log in', '/login', false], // the circle on phones
    ['Log in', '/login', false], // wide screens
  ]);
});

it('opens your own page from the circle on phones', () => {
  const [, ...links] = readLinks(render(Header, '/search', KOFI));
  expect(links).toContainEqual(['KYour profile', '/u/kofi_codes', false]);
});
