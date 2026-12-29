import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import BooksPage from './BooksPage';
import { LIBRARIES, SUBJECTS } from './libraries';

/** The part of an address that says whose it is: math.libretexts.org is libretexts.org. */
const ownerOf = (url) => new URL(url).hostname.split('.').slice(-2).join('.');

it('links only to the libraries themselves, over https, and never to a file', () => {
  for (const { name, links } of SUBJECTS) {
    expect(links.length, name).toBeGreaterThan(0);
    for (const { library, url } of links) expect(ownerOf(url), url).toBe(ownerOf(LIBRARIES[library].url));
  }
  const urls = [...Object.values(LIBRARIES), ...SUBJECTS.flatMap(({ links }) => links)].map(({ url }) => url);
  for (const url of urls) expect(url).toMatch(/^https:\/\/(?!.*\.(pdf|epub|zip)$)/i);
  expect(new Set(urls).size).toBe(urls.length);
});

it('shows every subject and library, each link in a new tab', () => {
  const html = renderToStaticMarkup(createElement(BooksPage));
  for (const { name } of [...SUBJECTS, ...Object.values(LIBRARIES)]) expect(html).toContain(name);
  const links = html.match(/<a [^>]*>/g);
  expect(links).toHaveLength(Object.keys(LIBRARIES).length + SUBJECTS.flatMap(({ links: list }) => list).length);
  for (const link of links) expect(link).toMatch(/target="_blank" rel="noreferrer"/);
});
