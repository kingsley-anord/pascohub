import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { searchPapers } from '@/features/search/api';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import { LatestPapers } from './LatestPapers';

vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));
vi.mock('@/features/search/api', () => ({ searchPapers: vi.fn() }));

const LOADING = { data: null, error: null, isLoading: true, retry: vi.fn() };
const PAPERS = Array.from({ length: 20 }, (_, index) => ({
  id: `p${index + 1}`,
  school: { slug: `s${index + 1}`, name: `School ${index + 1}`, shortName: null },
  course: { code: 'CSM281', title: 'Data Structures' },
  year: 2024,
  semester: 'FIRST',
  examType: 'RESIT',
  uploader: { nickname: 'kofi_codes' },
  fileKind: 'PDF',
  thumbUrl: null,
  voteCount: 3,
}));

function render(request) {
  useRequest.mockReturnValue({ ...LOADING, isLoading: false, ...request });
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(LatestPapers)));
}

it('shows the newest paper, then the next 6 from every school, and a link to all of them', () => {
  const html = render({ data: { items: PAPERS } });
  expect([...html.matchAll(/href="\/papers\/(p\d+)"/g)].map(([, id]) => id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7']);
  for (let number = 1; number <= 7; number += 1) expect(html).toContain(`School ${number}<`);
  for (const text of ['PDF', 'CSM281', 'Data Structures', '2024, 1st semester']) expect(html).toContain(text);
  expect(html).toMatch(/href="\/search"[^>]*>View all</);

  useRequest.mock.lastCall[1]();
  expect(searchPapers).toHaveBeenCalledWith({ sort: 'newest' });
});

it('leaves out the list when there is only one paper', () => {
  const html = render({ data: { items: PAPERS.slice(0, 1) } });
  expect(html).toContain('Newest paper');
  expect(html).not.toContain('Latest papers');
});

it('only says there are no papers yet', () => {
  const html = render({ data: { items: [] } });
  expect(html).toContain('No papers yet');
  expect(html).toContain('New uploads will show here.');
  expect(html).not.toMatch(/<a |<button/); // the navigation already has Upload
});

it('has loading and error states', () => {
  expect(render(LOADING)).toContain('Loading papers');
  const failed = render({ error: new ApiError('SERVER_ERROR', 'It broke.') });
  expect(failed).toContain('It broke.');
  expect(failed).toContain('Try again');
});
