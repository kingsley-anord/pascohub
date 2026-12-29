import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { LoadingStar } from './LoadingStar';

const render = (props) => renderToStaticMarkup(createElement(LoadingStar, props));

it("shows the logo's star, and says what is loading on the screen and to screen readers", () => {
  const html = render({ message: 'Loading papers' });
  const icon = readFileSync(new URL('../../public/icon.svg', import.meta.url), 'utf8');
  expect(icon).toContain(html.match(/points="[^"]+"/)[0]);
  expect(html).toMatch(/<p role="status"[^>]*>Loading papers<\/p>/);
  expect(html).not.toContain('progressbar');
});

it('stands still for people who ask for less motion', () => {
  const html = render({ message: 'Loading papers' });
  expect(html.match(/[\w:-]*animate-[\w-]+/g)).toEqual([
    'motion-safe:animate-spin',
    'motion-safe:animate-loading-line',
    'motion-safe:animate-rainbow',
  ]);
});

it('has the seven rainbow colours, in order, in the star and in the line', () => {
  const colours = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
  const namesIn = (text) => [...text.matchAll(/--c-rainbow-(\w+)/g)].map(([, name]) => name);
  expect(namesIn(render({ message: 'Loading papers' }))).toEqual(colours);
  // The line ends with its first colour, so it flows without a jump.
  expect(namesIn(readFileSync(new URL('../index.css', import.meta.url), 'utf8'))).toEqual([...colours, 'red']);
});

it('shows real progress when it is known', () => {
  const html = render({ message: 'Sending your files.', share: 0.456 });
  for (const text of ['role="progressbar"', 'aria-valuenow="45"', 'width:45%', '>45%<']) expect(html).toContain(text);
  expect(html).not.toContain('animate-loading-line');
});

it('leaves only an empty place for the next message when nothing is loading', () => {
  expect(render({ message: null })).toMatch(/^<div class="sr-only"><p role="status"[^>]*><\/p><\/div>$/);
});

it('can stay quiet', () => {
  expect(render({ message: 'Opening page 2 of 3', isQuiet: true })).not.toContain('status');
});
