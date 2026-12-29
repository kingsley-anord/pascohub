import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import HomePage from './HomePage';

const navigate = vi.hoisted(() => vi.fn());
vi.mock('react-router', async (load) => ({ ...(await load()), useNavigate: () => navigate }));
vi.mock('@/features/schools/SchoolPicker', () => ({ SchoolPicker: vi.fn(() => 'the school picker') }));
vi.mock('./LatestPapers', () => ({ LatestPapers: () => 'the latest papers' }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));

const SCHOOL = { id: 6, slug: 'university-of-ghana', name: 'University of Ghana', shortName: 'UG', aliases: [] };
const READY = { data: { items: [SCHOOL] }, error: null, isLoading: false, retry: vi.fn() };

function render(request = READY) {
  useRequest.mockReturnValue(request);
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));
}

beforeEach(() => vi.clearAllMocks());

it('shows the name, what the app does, the picker and the latest papers', () => {
  const html = render();
  expect(html).toMatch(/<h1[^>]*>PascoHub<\/h1>/);
  expect(html).toContain('Find and share past exam questions');
  expect(html).toContain('the school picker');
  expect(html).toContain('the latest papers');
  expect(html).not.toContain('href='); // the navigation already has the links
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
