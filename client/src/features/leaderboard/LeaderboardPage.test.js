import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import LeaderboardPage from './LeaderboardPage';

vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));

const LOADING = { data: null, error: null, isLoading: true, retry: vi.fn() };
const ROWS = Array.from({ length: 50 }, (_, index) => ({
  rank: index + 1,
  nickname: `student_${index + 1}`,
  stars: 5000 - index,
}));

function render(request, user = null) {
  useSession.mockReturnValue({ user });
  useRequest.mockReturnValue({ ...LOADING, isLoading: false, ...request });
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(LeaderboardPage)));
}

it('lists the top 50 in order, with a link to each profile', () => {
  const html = render({ data: { items: ROWS } });
  const rows = [...html.matchAll(/<li.*?<\/li>/g)].map(([row]) => row);
  expect(rows).toHaveLength(50);
  expect(rows[0]).toContain('href="/u/student_1"');
  expect(rows[0]).toContain('5,000');
  expect(rows[49]).toContain('href="/u/student_50"');
  expect(html).not.toContain('(you)');
});

it('marks your own row', () => {
  const html = render({ data: { items: ROWS } }, { nickname: 'student_7' });
  expect(html.match(/<li.*?<\/li>/g).findIndex((row) => row.includes('(you)'))).toBe(6);
});

it('invites an upload when nobody has stars', () => {
  const html = render({ data: { items: [] } });
  for (const text of ['No stars yet.', 'Upload a paper to start.', 'href="/upload"']) expect(html).toContain(text);
});

it('has loading and error states', () => {
  expect(render(LOADING)).toContain('Loading the leaderboard');
  expect(render({ error: new ApiError('SERVER_ERROR', 'It broke.') })).toContain('It broke.');
});
