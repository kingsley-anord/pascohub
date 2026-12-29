import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { PaperPicture } from './PaperPicture';

const render = (paper) => renderToStaticMarkup(createElement(PaperPicture, { paper }));

it('shows the first page of a PDF or a photo, loaded only when it is near', () => {
  for (const fileKind of ['PDF', 'IMAGES']) {
    expect(render({ fileKind, thumbUrl: '/page.jpg' })).toMatch(/<img src="\/page.jpg" alt="" loading="lazy"/);
  }
});

it('has the PDF box behind it, and only the box without a picture', () => {
  expect(render({ fileKind: 'PDF', thumbUrl: '/page.jpg' })).toContain('>PDF<');
  const html = render({ fileKind: 'PDF', thumbUrl: null });
  expect(html).toContain('>PDF<');
  expect(html).not.toContain('<img');
  expect(render({ fileKind: 'IMAGES', thumbUrl: null })).not.toContain('PDF');
});
