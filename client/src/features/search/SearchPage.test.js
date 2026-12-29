import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { Pagination } from '@/components/Pagination';
import { CourseAutocomplete } from '@/features/schools/CourseAutocomplete';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import { searchPapers } from './api';
import SearchPage from './SearchPage';

const setParams = vi.hoisted(() => vi.fn());
vi.mock('react-router', async (load) => {
  const router = await load();
  return { ...router, useSearchParams: () => [router.useSearchParams()[0], setParams] };
});
vi.mock('@/components/Pagination', () => ({ Pagination: vi.fn(() => null) }));
vi.mock('@/features/schools/SchoolPicker', () => ({ SchoolPicker: vi.fn(({ error }) => `school picker ${error ?? ''}`) }));
vi.mock('@/features/schools/CourseAutocomplete', () => ({ CourseAutocomplete: vi.fn(() => null) }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));
vi.mock('./api', () => ({ searchPapers: vi.fn() }));

const SCHOOL = { id: 6, slug: 'ug', name: 'University of Ghana', shortName: 'UG' };
const PAPER = {
  id: 'p1',
  school: SCHOOL,
  course: { code: 'CSM281', title: 'Data Structures' },
  year: 2024,
  semester: 'FIRST',
  examType: 'RESIT',
  uploader: { nickname: 'kofi_codes' },
  fileKind: 'PDF',
  thumbUrl: null,
  voteCount: 3,
};
const LOADING = { data: null, error: null, isLoading: true, retry: vi.fn() };
const ready = (data) => ({ ...LOADING, data, isLoading: false });
const failed = (error) => ({ ...LOADING, error, isLoading: false });
const found = (items, total = items.length) => ready({ items, page: 1, pageSize: 20, total });

function render(address, papers = found([PAPER], 41), schools = ready({ items: [SCHOOL] })) {
  useRequest.mockImplementation((key) => (key === 'schools' ? schools : papers));
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [address] }, createElement(SearchPage)));
}

const lastAddress = () => setParams.mock.lastCall[0].toString();

beforeEach(() => vi.clearAllMocks());

it('lists the papers of every school until one is picked', () => {
  const html = render('/search?sort=top&page=2');
  for (const text of ['school picker', '41 papers', 'University of Ghana', 'href="/papers/p1"']) expect(html).toContain(text);
  expect(html).not.toContain('Change school');
  useRequest.mock.calls.find(([key]) => key !== 'schools')[1]();
  expect(searchPapers).toHaveBeenCalledWith(expect.objectContaining({ school: '', sort: 'top', page: 2 }));
  SchoolPicker.mock.calls[0][0].onChange(SCHOOL);
  expect(lastAddress()).toBe('school=ug');
});

it('shows the school, the count and the papers', () => {
  const html = render('/search?school=ug');
  for (const text of ['University of Ghana', '41 papers', 'CSM281', 'href="/papers/p1"']) expect(html).toContain(text);
});

it('puts one school\'s papers under a heading for each course, in the order they came', () => {
  const inCourse = (id, code, year) => ({ ...PAPER, id, year, course: { code, title: `Title of ${code}` } });
  const papers = found([inCourse('p1', 'ACC101', 2024), inCourse('p2', 'ACC101', 2021), inCourse('p3', 'CSM281', 2025)]);
  const outline = (html) =>
    [...html.matchAll(/<h([34])[^>]*>(.*?)<\/h\1>/g)].map(([, level, text]) => `${level} ${text.replace(/<[^>]+>/g, '')}`);
  expect(outline(render('/search?school=ug', papers))).toEqual([
    '3 ACC101 Title of ACC101',
    '4 ACC101, 2024, 1st semester',
    '4 ACC101, 2021, 1st semester',
    '3 CSM281 Title of CSM281',
    '4 CSM281, 2025, 1st semester',
  ]);
  // The top papers, and the papers of every school, stay a plain list.
  for (const address of ['/search?school=ug&sort=top', '/search']) {
    expect(outline(render(address, papers))).toEqual(['3 ACC101', '3 ACC101', '3 CSM281']);
  }
});

it('hides its own title on phones only when the top bar says the same', () => {
  expect(render('/search')).toMatch(/<h1 class="[^"]*max-md:sr-only[^"]*">Search</);
  expect(render('/search?school=ug')).not.toMatch(/<h1 class="[^"]*sr-only/);
});

it('shows a course title in capitals in title case', () => {
  const shouting = { ...PAPER, course: { code: 'CSM281', title: 'DATA STRUCTURES AND ALGORITHMS' } };
  for (const address of ['/search?school=ug', '/search']) {
    expect(render(address, found([shouting]))).toContain('Data Structures and Algorithms');
  }
});

it('names the first way to sort after what it does', () => {
  expect(render('/search?school=ug')).toMatch(/aria-pressed="true"[^>]*>By course</);
  expect(render('/search')).toMatch(/aria-pressed="true"[^>]*>Newest</);
});

it('sends every filter in the address to the API', () => {
  render('/search?school=ug&course=csm281&year=2024&semester=FIRST&sort=top&page=2');
  useRequest.mock.calls.find(([key]) => key.startsWith('papers:'))[1]();
  expect(searchPapers).toHaveBeenCalledWith({
    school: 'ug',
    course: 'CSM281',
    year: '2024',
    semester: 'FIRST',
    sort: 'top',
    page: 2,
  });
});

it('goes back to page 1 for a new filter, and keeps the filters for a new page', () => {
  render('/search?school=ug&year=2024&page=2');
  CourseAutocomplete.mock.calls[0][0].onChange({ code: 'CSM281', title: 'Data Structures' });
  expect(lastAddress()).toBe('school=ug&course=CSM281&year=2024');
  Pagination.mock.calls[0][0].onPageChange(3);
  expect(lastAddress()).toBe('school=ug&year=2024&page=3');
});

it.each([
  ['/search', found([]), 'No papers yet<'],
  ['/search?school=ug', found([]), 'No papers yet for this school'],
  ['/search?school=ug&course=CSM281', found([]), 'No papers yet for this course'],
  ['/search?school=ug&year=2024', found([]), 'No papers match these filters'],
  ['/search?school=ug&page=9', found([], 41), 'This page has no papers'],
  ['/search?school=ug', LOADING, 'Loading papers'],
  ['/search?school=ug', failed(new ApiError('SERVER_ERROR', 'It broke.')), 'It broke.'],
  ['/search?school=nope', failed(new ApiError('NOT_FOUND', 'x')), 'find that school'],
])('at %s says what is going on', (address, papers, text) => {
  const html = render(address, papers);
  expect(html).toContain(text);
  expect(html).not.toContain('/upload'); // the navigation already has it
});

it('shows the loading star only while the papers load', () => {
  expect(render('/search', LOADING)).toMatch(/role="status"[^>]*>Loading papers</);
  for (const papers of [found([PAPER]), found([]), failed(new ApiError('SERVER_ERROR', 'It broke.'))]) {
    expect(render('/search', papers)).not.toContain('Loading papers');
  }
});

it('still shows the papers when the list of schools fails', () => {
  const html = render('/search?school=ug', undefined, failed(new ApiError('SERVER_ERROR', 'x')));
  expect(html).toContain('University of Ghana');
  expect(html).toContain('href="/papers/p1"');
});
