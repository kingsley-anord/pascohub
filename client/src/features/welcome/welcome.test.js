import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { Layout } from '@/components/Layout';
import { setBrowsing } from '@/features/auth/browsing';
import { useSession } from '@/features/auth/session';

import StartPage from './StartPage';

vi.mock('react-router', async (load) => ({ ...(await load()), ScrollRestoration: () => null }));
vi.mock('@/components/UpdateNotice', () => ({ UpdateNotice: () => null }));
vi.mock('@/lib/slowRequests', () => ({ useIsServerSlow: () => false }));
vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('@/features/home/HomePage', () => ({ default: () => 'the home page' }));

function open(address, status = 'guest') {
  useSession.mockReturnValue({ status, user: status === 'user' ? { nickname: 'kofi_codes' } : undefined });
  const start = createElement(Route, { index: true, element: createElement(StartPage) });
  const other = createElement(Route, { path: '*', element: 'another page' });
  const layout = createElement(Route, { element: createElement(Layout) }, start, other);
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [address] }, createElement(Routes, null, layout)),
  );
}

beforeEach(() => setBrowsing(false));

it('welcomes a guest at "/", without any navigation', () => {
  const html = open('/');
  for (const text of ['Welcome to PascoBooks!', 'Past questions and free textbooks.', 'Nickname or email', 'Show password', 'href="/signup"', 'Browse without signing in']) {
    expect(html).toContain(text);
  }
  expect(html).toMatch(/<button type="submit".*Log in/);
  expect(html).not.toMatch(/<nav|<header|the home page|Forgot/);
});

it('shows Home to a guest who chose to browse, until that is cleared', () => {
  setBrowsing(true);
  const html = open('/');
  expect(html).toContain('the home page');
  expect(html).toContain('<nav');
  setBrowsing(false);
  expect(open('/')).toContain('Welcome to PascoBooks!');
});

it.each(['user', 'restoring', 'failed'])('never shows it to someone who is signed in (%s)', (status) => {
  expect(open('/', status)).toContain('the home page');
});

it.each(['/papers/p1', '/search?school=ug', '/leaderboard', '/login'])('opens %s directly for a guest', (address) => {
  const html = open(address);
  expect(html).toContain('another page');
  expect(html).toContain('<nav');
  expect(html).not.toContain('Welcome to PascoBooks!');
});
