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

it('puts the first three on the podium and the others in the list, each person once', () => {
  const [podium, list] = render({ data: { items: ROWS } }).match(/<ol.*?<\/ol>/g);
  expect(podium.match(/<li/g)).toHaveLength(3);
  expect(podium).toContain('Rank 1');
  expect(list.match(/<li/g)).toHaveLength(47);
});

it.each([1, 2, 3])('shows only the podium for %i people', (count) => {
  const html = render({ data: { items: ROWS.slice(0, count) } });
  expect(html.match(/<ol/g)).toHaveLength(1);
  expect(html.match(/<li/g)).toHaveLength(count);
});

it('gives people who share a rank the same number and the same step', () => {
  const ranks = [1, 1, 3, 3];
  const html = render({ data: { items: ranks.map((rank, index) => ({ ...ROWS[index], rank })) } });
  const steps = [...html.matchAll(/<li.*?<\/li>/g)].slice(0, 3).map(([place]) => place.match(/mt-1[^>]*>\d/)[0]);
  expect(steps[1]).toBe(steps[0]);
  expect(steps[2]).toMatch(/>3$/);
  expect(html.match(/lucide-trophy/g)).toHaveLength(2);
});

it('marks you on the podium or in the list', () => {
  expect(render({ data: { items: ROWS } }, { nickname: 'student_2' }).match(/\(you\)/g)).toHaveLength(1);

  const html = render({ data: { items: ROWS } }, { nickname: 'student_7' });
  expect(html.match(/<li.*?<\/li>/g).findIndex((row) => row.includes('(you)'))).toBe(6);
});

it('says when nobody has stars, without an upload link', () => {
  const html = render({ data: { items: [] } });
  expect(html).toContain('No stars yet');
  expect(html).not.toContain('/upload');
});

it('has loading and error states', () => {
  expect(render(LOADING)).toContain('Loading the leaderboard');
  expect(render({ error: new ApiError('SERVER_ERROR', 'It broke.') })).toContain('It broke.');
});
