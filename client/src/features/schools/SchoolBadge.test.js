import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';

import schools from '@/mocks/data/schools.json';

import { getBadgeColour, getBadgeText } from './badge';
import { SchoolBadge } from './SchoolBadge';

const KNUST = schools.find(({ aliases }) => aliases.includes('knust'));
const render = (school) => renderToStaticMarkup(createElement(SchoolBadge, { school }));
const named = (name, shortName = null) => ({ name, shortName, slug: 'x' });

afterEach(() => vi.unstubAllGlobals());

it('has the short name, or the initials, short enough to read', () => {
  expect(getBadgeText(KNUST)).toBe('KNUST');
  expect(getBadgeText(named('Unique Citizens College'))).toBe('UCC');
  expect(getBadgeText(named('Sample College of Health and Allied Sciences, Accra'))).toBe('SCHA');
  expect(getBadgeText(named('Open University of Malaysia (OUM)', 'OUM'))).toBe('OUM');
  expect(schools.map(getBadgeText)).toEqual(expect.arrayContaining(['CKT', 'AAM', 'UMaT']));
  for (const school of schools) expect(getBadgeText(school)).toMatch(/^\w{1,6}$/);
});

it('keeps one colour for each school, and uses all eight', () => {
  expect(getBadgeColour(KNUST)).toBe(getBadgeColour({ slug: KNUST.slug }));
  expect(new Set(schools.map(getBadgeColour)).size).toBe(8);
});

it('shows the logo only when the file was there at build time', () => {
  vi.stubGlobal('__SCHOOL_LOGOS__', []);
  expect(render(KNUST)).toMatch(/^<svg[^>]*aria-hidden="true".*KNUST/);
  vi.stubGlobal('__SCHOOL_LOGOS__', [KNUST.slug]);
  expect(render(KNUST)).toContain(`src="/school-logos/${KNUST.slug}.png"`);
  expect(render(KNUST)).toMatch(/^<img.*alt="".*loading="lazy"/);
  expect(render(schools[0])).toMatch(/^<svg/);
});
