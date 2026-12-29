import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { createFailureLimit } from './failureLimit.js';

const MINUTE = 60 * 1000;
let limit;

function fail(key, times = 1) {
  for (let count = 0; count < times; count += 1) {
    limit.start(key);
    limit.finish(key, { hasFailed: true });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  limit = createFailureLimit({ max: 3, windowMs: 15 * MINUTE });
});
afterEach(() => vi.useRealTimers());

it('blocks a key for the whole time from its last allowed failure, then counts from zero', () => {
  fail('a', 2);
  vi.advanceTimersByTime(14 * MINUTE);
  expect(limit.getWait('a')).toBe(0);
  fail('a');
  expect(limit.getWait('a')).toBe(15 * MINUTE);
  expect(limit.getWait('b')).toBe(0);
  vi.advanceTimersByTime(15 * MINUTE);
  expect(limit.getWait('a')).toBe(0);
  fail('a', 2);
  expect(limit.getWait('a')).toBe(0);
});

it('forgets failures that are older than the window', () => {
  fail('a', 2);
  vi.advanceTimersByTime(15 * MINUTE);
  fail('a', 2);
  expect(limit.getWait('a')).toBe(0);
});

it('starts again after a reset, and never counts a success', () => {
  fail('a', 2);
  limit.reset('a');
  fail('a', 2);
  limit.start('a');
  limit.finish('a', { hasFailed: false });
  expect(limit.getWait('a')).toBe(0);
});

it('counts tries that are still being checked', () => {
  for (let count = 0; count < 3; count += 1) limit.start('a');
  expect(limit.getWait('a')).toBeGreaterThan(0);
  limit.finish('a', { hasFailed: false });
  expect(limit.getWait('a')).toBe(0);
});

it('does not remember old keys for ever', () => {
  for (let count = 0; count < 50; count += 1) fail(`key ${count}`);
  vi.advanceTimersByTime(15 * MINUTE);
  fail('new');
  expect(limit.size).toBe(1);
});
