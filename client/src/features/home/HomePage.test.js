import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth/session';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import HomePage from './HomePage';

const navigate = vi.hoisted(() => vi.fn());
vi.mock('react-router', async (load) => ({ ...(await load()), useNavigate: () => navigate }));
vi.mock('@/features/schools/SchoolPicker', () => ({ SchoolPicker: vi.fn(() => 'the school picker') }));
vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('./LatestPapers', () => ({ LatestPapers: () => 'the latest papers' }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));

const SCHOOL = { id: 6, slug: 'university-of-ghana', name: 'University of Ghana', shortName: 'UG', aliases: [] };
const READY = { data: { items: [SCHOOL] }, error: null, isLoading: false, retry: vi.fn() };

function render(request = READY, session = { status: 'guest' }) {
  useSession.mockReturnValue(session);
  useRequest.mockReturnValue(request);
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));
}

beforeEach(() => vi.clearAllMocks());

it('welcomes a guest, with the picker, the latest papers and no upload link', () => {
  const html = render();
  expect(html).toMatch(/<h1[^>]*>Find your <span[^>]*>past papers<\/span><\/h1>/);
  expect(html).toMatch(/<h1[^>]*>Welcome<\/h1><p[^>]*>Which paper are you looking for\?<\/p>/); // phones
  for (const text of [ 'the school picker', 'the latest papers']) {
    expect(html).toContain(text);
  }
  expect(html).not.toContain('/upload'); // the navigation already has it
  expect(html.match(/href="\/books"/g)).toHaveLength(1); // the only way there
});

it('greets a signed-in person', () => {
  const html = render(READY, { status: 'user', user: { nickname: 'kofi_codes' } });
  expect(html).toMatch(/<h1[^>]*>Hi, kofi_codes<\/h1>/);
  expect(html).toContain('href="/u/kofi_codes"'); // the profile circle
  expect(html).not.toContain('Welcome');
});

it('does not call someone a guest while their login is checked', () => {
  const html = render(READY, { status: 'restoring' });
  expect(html).not.toMatch(/Welcome|Hi,/);
});

it('opens a popular school or every school in one tap, even when the school list fails', () => {
  const html = render({ ...READY, data: null, error: new ApiError('SERVER_ERROR', 'It broke.') });
  const links = [...html.matchAll(/aria-label="(\w+), [^"]+"[^>]*href="\/search([^"]*)"/g)].map(([, label, query]) => [label, query]);
  expect(links).toEqual([
    ['GCTU', '?school=ghana-communication-technology-university'],
    ['KNUST', '?school=kwame-nkrumah-university-of-science-and-technology'],
    ['UG', '?school=university-of-ghana'],
    ['UCC', '?school=university-of-cape-coast'],
    ['More', ''],
  ]);
});

it('opens the search page for the picked school, and only for a picked one', () => {
  render();
  const { onChange, isRequired } = SchoolPicker.mock.calls[0][0];
  expect(isRequired).toBe(false);
  onChange(null);
  expect(navigate).not.toHaveBeenCalled();
  onChange(SCHOOL);
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/search?school=university-of-ghana');
});

it.each([
  ['loading', { ...READY, data: null, isLoading: true }, 'Loading the schools'],
  ['empty', { ...READY, data: { items: [] } }, 'No schools to show yet'],
  ['error', { ...READY, data: null, error: new ApiError('SERVER_ERROR', 'It broke. Try again.') }, 'It broke.'],
])('keeps the latest papers and hides the picker in the %s state', (_name, request, text) => {
  const html = render(request);
  expect(html).toContain(text);
  expect(html).not.toContain('the school picker');
  expect(html).toContain('the latest papers');
});
