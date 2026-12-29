import { fileURLToPath } from 'node:url';

import sharp from 'sharp';
import { expect, it } from 'vitest';

import tailwind from '../../client/tailwind.config.js';

const toHex = (pixel) => `#${Buffer.from(pixel).toString('hex')}`.toUpperCase();

it.each([
  ['icon-maskable-512.png', 512],
  ['apple-touch-icon.png', 180],
])('%s is filled to its corners, so phones show no white there', async (name, size) => {
  const file = fileURLToPath(new URL(`../../client/public/${name}`, import.meta.url));
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  expect(info).toMatchObject({ width: size, height: size, channels: 3 }); // 3 channels: nothing see-through
  const last = size - 1;
  for (const [x, y] of [[0, 0], [last, 0], [0, last], [last, last]]) {
    const start = (y * size + x) * 3;
    expect(toHex(data.subarray(start, start + 3))).toBe(tailwind.theme.colors.primary.DEFAULT);
  }
});
