import { afterEach, expect, it, vi } from 'vitest';

import { clearSession } from '@/lib/auth';

import { setBrowsing } from './browsing';
import { logOut } from './logOut';

vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));
vi.mock('@/lib/auth', () => ({ clearSession: vi.fn() }));

function stubStorage() {
  const saved = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  });
  return saved;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('remembers the choice on the device, and logging out clears it', () => {
  const saved = stubStorage();
  setBrowsing(true);
  expect(saved.size).toBe(1);
  logOut(vi.fn());
  expect(saved.size).toBe(0);
});

it('logs out before it opens "/", so that move is the last one', () => {
  stubStorage();
  const navigate = vi.fn(() => expect(clearSession).toHaveBeenCalledOnce());
  logOut(navigate);
  expect(navigate).toHaveBeenCalledWith('/', { replace: true });
});

it('does not break when the browser blocks storage', () => {
  vi.stubGlobal('localStorage', {
    setItem: () => {
      throw new Error('blocked');
    },
  });
  expect(() => setBrowsing(true)).not.toThrow();
  setBrowsing(false);
});
