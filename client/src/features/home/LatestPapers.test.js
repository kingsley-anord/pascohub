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

it('shows the 6 newest papers from every school, each with its school and a link', () => {
  const html = render({ data: { items: PAPERS } });
  expect([...html.matchAll(/href="\/papers\/(p\d+)"/g)].map(([, id]) => id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
  for (let number = 1; number <= 6; number += 1) expect(html).toContain(`School ${number}<`);

  useRequest.mock.lastCall[1]();
  expect(searchPapers).toHaveBeenCalledWith({ sort: 'newest' });
});

it('invites the first upload when there are no papers', () => {
  const html = render({ data: { items: [] } });
  expect(html).toContain('Be the first to upload');
  expect(html).toContain('href="/upload"');
});

it('has loading and error states', () => {
  expect(render(LOADING)).toContain('Loading papers');
  const failed = render({ error: new ApiError('SERVER_ERROR', 'It broke.') });
  expect(failed).toContain('It broke.');
  expect(failed).toContain('Try again');
});
