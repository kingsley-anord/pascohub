import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/ApiError';
import { showApiError } from '@/lib/formErrors';

import { uploadPaper } from './api';
import { celebrateUpload } from './celebrate';
import UploadPage from './UploadPage';

const { navigate, handleSubmit } = vi.hoisted(() => ({ navigate: vi.fn(), handleSubmit: vi.fn() }));
vi.mock('react-router', async (load) => ({ ...(await load()), useNavigate: () => navigate }));
vi.mock('react-hook-form', async (load) => ({
  ...(await load()),
  Controller: () => null,
  useWatch: () => [null, null],
  useForm: () => ({
    control: {},
    register: () => ({}),
    reset: vi.fn(),
    formState: { errors: {}, isSubmitting: false, submitCount: 0 },
    handleSubmit,
  }),
}));
vi.mock('@/features/auth/session', () => ({ useSession: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/formErrors', () => ({ showApiError: vi.fn() }));
vi.mock('./uploadForm', async (load) => ({ ...(await load()), toFormData: () => 'form' }));
vi.mock('./api', () => ({ uploadPaper: vi.fn() }));
vi.mock('./celebrate', () => ({ celebrateUpload: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

/** Sends the form, as the page does once every field is right. */
function submit() {
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(UploadPage)));
  return handleSubmit.mock.lastCall[0]({});
}

it('celebrates once, only when the server has confirmed, and opens the paper right away', async () => {
  let confirm;
  uploadPaper.mockReturnValue(new Promise((resolve) => (confirm = resolve)));
  const sending = submit();
  expect(celebrateUpload).not.toHaveBeenCalled();
  confirm({ paper: { id: 'p9' } });
  await sending;
  expect(celebrateUpload).toHaveBeenCalledOnce();
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/papers/p9', { replace: true });
});

it('never celebrates an upload that failed', async () => {
  uploadPaper.mockRejectedValue(new ApiError('NETWORK_ERROR', 'x'));
  await submit();
  expect(showApiError).toHaveBeenCalledOnce();
  expect(celebrateUpload).not.toHaveBeenCalled();
  expect(navigate).not.toHaveBeenCalled();
});
