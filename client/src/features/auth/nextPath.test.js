import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { readNext, toLogin } from './nextPath';

beforeEach(() => vi.stubGlobal('window', { location: { origin: 'https://app.test' } }));
afterEach(() => vi.unstubAllGlobals());

it('comes back to the same page, with its filters', () => {
  const url = toLogin({ pathname: '/search', search: '?school=ug&page=2' });
  expect(readNext(url.slice(url.indexOf('?')))).toBe('/search?school=ug&page=2');
});

it.each(['', 'https://evil.test', '//evil.test', '/\\evil.test', '/\t/evil.test', '/.//evil.test', 'javascript:alert(1)', 'upload'])(
  'goes Home for "%s"',
  (next) => expect(readNext(`?next=${encodeURIComponent(next)}`)).toBe('/'),
);
