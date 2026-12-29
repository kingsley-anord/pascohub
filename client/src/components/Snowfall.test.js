import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getSnowfall, SNOW_MS, startSnowfall } from '@/lib/snowfall';

import { Snowfall } from './Snowfall';

const render = () => renderToStaticMarkup(createElement(Snowfall));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
});

it('snows for 3 seconds, and only after it is started', () => {
  expect(render()).toBe('');
  startSnowfall();
  vi.advanceTimersByTime(SNOW_MS - 1);
  expect(render()).toContain('animate-snow');
  vi.advanceTimersByTime(1);
  expect(render()).toBe('');
});

it('starts again for a second upload, for its full time', () => {
  startSnowfall();
  const first = getSnowfall();
  vi.advanceTimersByTime(2000);
  startSnowfall();
  expect(getSnowfall()).not.toBe(first);
  vi.advanceTimersByTime(2000);
  expect(render()).not.toBe('');
});

it('lets taps through, and is hidden from screen readers and for less motion', () => {
  startSnowfall();
  const [box] = render().match(/^<div[^>]*>/);
  for (const text of ['pointer-events-none', 'aria-hidden="true"', 'motion-reduce:hidden']) expect(box).toContain(text);
});

it('has two-tone flakes that all land before the snow ends', () => {
  startSnowfall();
  const html = render();
  const count = html.match(/animate-snow/g).length;
  expect(html.match(/text-bar/g)).toHaveLength(count);
  expect(html.match(/text-white/g)).toHaveLength(count);
  const times = [...html.matchAll(/animation-delay:([\d.]+)ms;animation-duration:(\d+)ms/g)];
  expect(times).toHaveLength(count);
  expect(Math.max(...times.map(([, delay, fall]) => Number(delay) + Number(fall)))).toBeLessThanOrEqual(SNOW_MS);
});
