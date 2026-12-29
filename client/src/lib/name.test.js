import { expect, it } from 'vitest';

import { pwa } from '../../pwa.config.js';

const files = import.meta.glob(['/index.html', '/public/*.svg', '/src/**/*.{js,jsx}', '!/src/**/*.test.js'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

it('calls the app PascoBooks everywhere (D-037)', () => {
  expect(pwa.manifest).toMatchObject({ id: '/', name: 'PascoBooks', short_name: 'PascoBooks' });
  expect(files['/index.html']).toContain('<title>PascoBooks</title>');
  expect(Object.keys(files).filter((file) => files[file].includes('PascoHub'))).toEqual([]);
});

it('keeps the old storage keys, so nobody is signed out', () => {
  expect(files['/src/lib/auth.js']).toContain("'pascohub_token'");
  expect(files['/src/features/auth/browsing.js']).toContain("'pascohub_browsing'");
});
