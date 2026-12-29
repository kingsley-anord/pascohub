import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import AboutPage from './AboutPage';

it('says what the app is, three steps, the upload rule and who makes it, with no contact details', () => {
  const html = renderToStaticMarkup(createElement(AboutPage));
  expect(html).toContain('Past questions and free textbooks for tertiary students in Ghana.');
  expect(html.match(/<li/g)).toHaveLength(3);
  expect(html).toContain('Upload only papers you are allowed to share.');
  expect(html).toContain('student team project');
  expect(html).not.toMatch(/@|mailto:|tel:/);
});
