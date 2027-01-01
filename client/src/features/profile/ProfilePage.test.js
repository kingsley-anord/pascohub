import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import { getProfile } from './api';
import ProfilePage from './ProfilePage';

vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));
vi.mock('./api', () => ({ getProfile: vi.fn() }));

const USER = { nickname: 'kofi_codes', stars: 1250, joinedAt: '2026-01-10T09:00:00.000Z' };
const PAPER = {
  id: 'p1',
  course: { code: 'CSM281', title: 'Data Structures' },
  year: 2024,
  semester: 'FIRST',
  examType: 'RESIT',
  uploader: { nickname: 'kofi_codes' },
  fileKind: 'PDF',
  thumbUrl: null,
  voteCount: 3,
};
const makePapers = (length) => Array.from({ length }, (_, index) => ({ ...PAPER, id: `p${index}` }));
const LOADING = { data: null, error: null, isLoading: true, retry: vi.fn() };
const found = (papers) => ({ ...LOADING, data: { user: USER, papers }, isLoading: false });
const failed = (code, message) => ({ ...LOADING, error: new ApiError(code, message), isLoading: false });

function render(request, { viewer, address = '/u/kofi_codes' } = {}) {
  useRequest.mockReturnValue(request);
  useSession.mockReturnValue(viewer ? { status: 'user', user: { nickname: viewer } } : { status: 'guest' });
  const route = createElement(Route, { path: '/u/:nickname', element: createElement(ProfilePage) });
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [address] }, createElement(Routes, null, route)),
  );
}

it('shows the nickname, stars, join date and papers', () => {
  const html = render(found([PAPER]));
  for (const text of ['kofi_codes</h1>', '1,250', '10 January 2026', '1 paper<', 'href="/papers/p1"']) {
    expect(html).toContain(text);
  }
});

it('has Share PascoBooks, Change password and Log out on your own profile only, even when it did not load', () => {
  const buttons = /Share PascoBooks.*Change password.*Log out/;
  expect(render(found([PAPER]), { viewer: 'kofi_codes' })).toMatch(buttons);
  expect(render(failed('SERVER_ERROR', 'It broke.'), { viewer: 'kofi_codes' })).toMatch(buttons);
  for (const viewer of ['ama_reads', undefined]) {
    expect(render(found([PAPER]), { viewer })).not.toMatch(/Share PascoBooks|Change password|Log out/);
  }
});

it('says when there are no papers, without an upload link', () => {
  const own = render(found([]), { viewer: 'kofi_codes' });
  const other = render(found([]));
  expect(own).toContain('Papers you share will show here.');
  expect(other).toContain('Papers they share will show here.');
  expect(own + other).not.toContain('/upload');
});

it('says when it shows only the newest papers', () => {
  expect(render(found(makePapers(2)))).toContain('2 papers');
  expect(render(found(makePapers(50)))).toContain('Newest 50 papers');
});

it.each([
  [LOADING, 'Loading the profile'],
  [failed('SERVER_ERROR', 'It broke.'), 'It broke.'],
  [failed('NOT_FOUND', 'x'), 'find that person'],
])('says what is going on (%#)', (request, text) => {
  expect(render(request)).toContain(text);
});

it('finds a nickname typed with capitals', () => {
  render(LOADING, { address: '/u/Kofi_Codes' });
  useRequest.mock.lastCall[1]();
  expect(getProfile).toHaveBeenCalledWith('kofi_codes');
});
