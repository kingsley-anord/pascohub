import { toast } from 'sonner';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { shareApp } from './shareApp';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const URL = 'https://pascohub.vercel.app';
const failWith = (name) => vi.fn().mockRejectedValue(new DOMException('x', name));
const writeText = vi.fn();
const useBrowser = (extra) => vi.stubGlobal('navigator', { clipboard: { writeText }, ...extra });

beforeEach(() => {
  vi.clearAllMocks();
  writeText.mockResolvedValue();
});
afterEach(() => vi.unstubAllGlobals());

it('opens the share menu with the link', async () => {
  const share = vi.fn().mockResolvedValue();
  useBrowser({ share });
  await shareApp();
  expect(share).toHaveBeenCalledWith({
    title: 'PascoBooks',
    text: 'Past questions and free textbooks.',
    url: URL,
  });
  expect(writeText).not.toHaveBeenCalled();
});

it('does nothing more when the person closes the menu', async () => {
  useBrowser({ share: failWith('AbortError') });
  await shareApp();
  expect(writeText).not.toHaveBeenCalled();
  expect(toast.error).not.toHaveBeenCalled();
});

it.each([
  ['there is no share menu', undefined],
  ['the menu fails', failWith('NotAllowedError')],
])('copies the link when %s', async (_reason, share) => {
  useBrowser({ share });
  await shareApp();
  expect(writeText).toHaveBeenCalledWith(URL);
  expect(toast.success).toHaveBeenCalledWith('Link copied');
});

it('shows the link when it cannot be copied either', async () => {
  useBrowser({ clipboard: undefined });
  await shareApp();
  expect(toast.error).toHaveBeenCalledWith(expect.any(String), { description: URL });
});
