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
vi.mock('@/features/auth/session', () => ({ useSession: vi.fn() }));
vi.mock('@/features/schools/SchoolPicker', () => ({ SchoolPicker: vi.fn(() => 'the school picker') }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));

const SCHOOL = { id: 6, slug: 'university-of-ghana', name: 'University of Ghana', shortName: 'UG', aliases: [] };
const READY = { data: { items: [SCHOOL] }, error: null, isLoading: false, retry: vi.fn() };

function render(request = READY, status = 'guest') {
  useRequest.mockReturnValue(request);
  useSession.mockReturnValue({ status });
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));
}

beforeEach(() => vi.clearAllMocks());

it('shows the name, what the app does, the picker and the links', () => {
  const html = render();
  expect(html).toMatch(/<h1[^>]*>PascoHub<\/h1>/);
  expect(html).toContain('Find and share past exam questions');
  expect(html).toContain('the school picker');
  expect(html).toContain('href="/upload"');
  expect(html).toContain('href="/leaderboard"');
});

it('opens the search page for the picked school, and only for a picked one', () => {
  render();
  const { onChange } = SchoolPicker.mock.calls[0][0];
  onChange(null);
  expect(navigate).not.toHaveBeenCalled();
  onChange(SCHOOL);
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/search?school=university-of-ghana');
});

it('asks only guests to log in to upload', () => {
  expect(render(READY, 'guest')).toContain('Log in to upload');
  for (const status of ['user', 'restoring', 'failed']) {
    expect(render(READY, status)).toContain('Upload a paper');
  }
});

it.each([
  ['loading', { ...READY, data: null, isLoading: true }, 'Loading the schools'],
  ['empty', { ...READY, data: { items: [] } }, 'No schools to show yet'],
  ['error', { ...READY, data: null, error: new ApiError('SERVER_ERROR', 'It broke. Try again.') }, 'It broke.'],
])('keeps the links and hides the picker in the %s state', (_name, request, text) => {
  const html = render(request);
  expect(html).toContain(text);
  expect(html).not.toContain('the school picker');
  expect(html).toContain('href="/leaderboard"');
});
