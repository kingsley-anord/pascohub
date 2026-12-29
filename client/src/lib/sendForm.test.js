import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { clearSession, getToken, setSession } from './auth';
import { http } from './http';
import { NO_ANSWER_AFTER_MS, STALLED_AFTER_MS } from './sendForm';
import { isServerSlow, SLOW_AFTER_MS } from './slowRequests';

vi.mock('./config', () => ({ config: { useMocks: false, apiUrl: 'http://api.test/api' } }));

let request;
class FakeRequest {
  upload = {};
  headers = {};
  constructor() {
    request = this;
  }
  open(method, url) {
    Object.assign(this, { method, url });
  }
  setRequestHeader(name, value) {
    this.headers[name] = value;
  }
  send(body) {
    this.body = body;
  }
  abort() {
    this.onabort();
  }
  answer(status, body) {
    Object.assign(this, { status, responseText: typeof body === 'string' ? body : JSON.stringify(body) });
    this.onload();
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('XMLHttpRequest', FakeRequest);
  vi.stubGlobal('navigator', { onLine: true });
});

afterEach(() => {
  clearSession();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('sends the form with the token, tells how far it is, and gives the answer', async () => {
  setSession({ token: 'abc', user: null });
  const form = new FormData();
  const onProgress = vi.fn();
  const answer = http.upload('/papers', form, { onProgress });
  expect(request).toMatchObject({ method: 'POST', url: 'http://api.test/api/papers', body: form });
  expect(request.headers).toEqual({ Authorization: 'Bearer abc' });
  request.upload.onprogress({ loaded: 1, total: 4 });
  request.upload.onload();
  request.answer(201, { paper: { id: 'p1' } });
  await expect(answer).resolves.toEqual({ paper: { id: 'p1' } });
  expect(onProgress.mock.calls).toEqual([[0.25], [1]]);
});

it('throws the error shape, and signs out when the login has ended', async () => {
  setSession({ token: 'abc', user: null });
  const refused = http.upload('/papers', new FormData());
  request.answer(401, { error: { code: 'UNAUTHENTICATED', message: 'Log in to continue.' } });
  await expect(refused).rejects.toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });
  expect(getToken()).toBeNull();

  const broken = http.upload('/papers', new FormData());
  request.answer(502, '<html>');
  await expect(broken).rejects.toMatchObject({ code: 'SERVER_ERROR', status: 502 });
});

it.each([
  ['the phone is offline', 'OFFLINE', () => {
    navigator.onLine = false;
    request.onerror();
  }],
  ['the connection drops', 'NETWORK_ERROR', () => request.onerror()],
  ['nothing moves for a long time', 'CONNECTION_TOO_SLOW', () => vi.advanceTimersByTime(STALLED_AFTER_MS)],
  ['it drops after everything was sent', 'NO_ANSWER', () => {
    request.upload.onload();
    request.onerror();
  }],
  ['the server never answers', 'NO_ANSWER', () => {
    request.upload.onload();
    vi.advanceTimersByTime(NO_ANSWER_AFTER_MS);
  }],
])('explains it when %s', async (name, code, happen) => {
  const upload = http.upload('/papers', new FormData());
  const failure = expect(upload).rejects.toMatchObject({ code, message: expect.stringContaining('etails') });
  happen();
  await failure;
});

it('is patient while a slow connection still moves', async () => {
  const upload = http.upload('/papers', new FormData());
  for (let step = 1; step <= 5; step += 1) {
    vi.advanceTimersByTime(STALLED_AFTER_MS - 1);
    request.upload.onprogress({ loaded: step, total: 10 });
  }
  request.answer(201, { paper: {} });
  await expect(upload).resolves.toEqual({ paper: {} });
});

it('blames the server for waiting only after everything was sent (FR-SYS-05)', async () => {
  const upload = http.upload('/papers', new FormData());
  await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS + 1);
  expect(isServerSlow()).toBe(false);
  request.upload.onload();
  await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS + 1);
  expect(isServerSlow()).toBe(true);
  request.answer(201, { paper: {} });
  await upload;
  expect(isServerSlow()).toBe(false);
});
