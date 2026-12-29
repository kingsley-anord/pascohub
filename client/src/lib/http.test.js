import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { clearSession, getToken, onSignedOut, setSession } from './auth';
import { http } from './http';
import { isServerSlow, SLOW_AFTER_MS } from './slowRequests';

vi.mock('./config', () => ({ config: { useMocks: false, apiUrl: 'http://api.test/api' } }));

const answer = (status, body) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => vi.stubGlobal('fetch', vi.fn()));

afterEach(() => {
  clearSession();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('sends the token and leaves empty filters out of the URL', async () => {
  setSession({ token: 'abc', user: null });
  fetch.mockResolvedValue(answer(200, { items: [] }));

  await expect(http.get('/papers', { school: 'ug', course: '', year: undefined })).resolves.toEqual({ items: [] });

  const [url, options] = fetch.mock.calls[0];
  expect(url).toBe('http://api.test/api/papers?school=ug');
  expect(options.headers.Authorization).toBe('Bearer abc');
});

it('sends FormData as it is, and returns null for 204', async () => {
  const form = new FormData();
  fetch.mockResolvedValue(answer(204));

  await expect(http.post('/papers', form)).resolves.toBeNull();

  const [, options] = fetch.mock.calls[0];
  expect(options.body).toBe(form);
  expect(options.headers['Content-Type']).toBeUndefined();
});

it('throws the error shape, with its fields', async () => {
  const fields = { year: 'Year must be between 2000 and 2026.' };
  fetch.mockResolvedValue(answer(400, { error: { code: 'VALIDATION_ERROR', message: fields.year, fields } }));

  await expect(http.get('/papers')).rejects.toMatchObject({
    code: 'VALIDATION_ERROR',
    message: fields.year,
    status: 400,
    fields,
  });
});

it('gives a plain message when the answer is not JSON or there is no network', async () => {
  fetch.mockResolvedValueOnce(new Response('<html>', { status: 502 }));
  await expect(http.get('/schools')).rejects.toMatchObject({ code: 'SERVER_ERROR', status: 502 });

  fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  await expect(http.get('/schools')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
});

it('signs out on UNAUTHENTICATED but not on a wrong password', async () => {
  const listener = vi.fn();
  const stop = onSignedOut(listener);
  setSession({ token: 'abc', user: { nickname: 'sample_student' } });

  fetch.mockResolvedValueOnce(answer(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Wrong.' } }));
  await expect(http.post('/auth/login', {})).rejects.toThrow('Wrong.');
  expect(getToken()).toBe('abc');

  fetch.mockResolvedValueOnce(answer(401, { error: { code: 'UNAUTHENTICATED', message: 'Log in.' } }));
  await expect(http.get('/auth/me')).rejects.toThrow('Log in.');
  expect(getToken()).toBeNull();
  expect(listener).toHaveBeenCalledOnce();
  stop();
});

it('forgets an old login quietly when the app opens', async () => {
  const listener = vi.fn();
  const stop = onSignedOut(listener);
  setSession({ token: 'old', user: null });

  fetch.mockResolvedValueOnce(answer(401, { error: { code: 'UNAUTHENTICATED', message: 'Log in.' } }));
  await expect(http.get('/auth/me')).rejects.toThrow('Log in.');
  expect(getToken()).toBeNull();
  expect(listener).not.toHaveBeenCalled();
  stop();
});

it('turns the slow-server notice on after 5 seconds and off when the answer comes (FR-SYS-05)', async () => {
  vi.useFakeTimers();
  let finish;
  fetch.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const request = http.get('/schools');

  await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS - 1);
  expect(isServerSlow()).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(isServerSlow()).toBe(true);

  finish(answer(200, { items: [] }));
  await request;
  expect(isServerSlow()).toBe(false);
});
