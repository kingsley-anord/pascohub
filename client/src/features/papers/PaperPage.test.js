import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/ApiError';
import { useRequest } from '@/lib/useRequest';

import { PaperFiles } from './PaperFiles';
import PaperPage from './PaperPage';

vi.mock('@/lib/auth', () => ({ useHasToken: () => false, useCurrentUser: () => null }));
vi.mock('@/lib/useRequest', () => ({ useRequest: vi.fn() }));

const render = (element) => renderToStaticMarkup(createElement(MemoryRouter, null, element));
const renderFiles = (fileKind, count) => {
  const files = Array.from({ length: count }, (_, index) => ({ id: `f${index}`, url: `/${index}` }));
  return render(createElement(PaperFiles, { paper: { files, fileKind, course: { code: 'CSC201' }, year: 2024 } }));
};

beforeEach(() => vi.stubGlobal('navigator', { pdfViewerEnabled: true }));

it('says a paper is opening, until it fails', () => {
  useRequest.mockReturnValue({ data: null, error: null, isLoading: true });
  expect(render(createElement(PaperPage))).toMatch(/role="status"[^>]*>Opening the paper</);
  useRequest.mockReturnValue({ data: null, error: new ApiError('SERVER_ERROR', 'It broke.'), isLoading: false, retry: vi.fn() });
  const html = render(createElement(PaperPage));
  for (const text of ['It broke.', 'Try again']) expect(html).toContain(text);
  expect(html).not.toContain('Opening');
});

it('shows the star on every page that is opening, and reads out only the first', () => {
  const html = renderFiles('IMAGES', 3);
  expect(html.match(/Opening page \d of 3/g)).toHaveLength(3);
  expect(html.match(/role="status"/g)).toHaveLength(1);
});

it('shows the star over a PDF only where the browser can show one', () => {
  expect(renderFiles('PDF', 1)).toContain('Opening the PDF');
  vi.stubGlobal('navigator', { pdfViewerEnabled: false });
  expect(renderFiles('PDF', 1)).not.toContain('Opening the PDF');
});
