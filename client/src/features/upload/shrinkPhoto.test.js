import { expect, it, vi } from 'vitest';

import { checkFile } from './checkFiles';
import { fitSize, shrinkPhoto } from './shrinkPhoto';

const MB = 1024 * 1024;
const makeFile = (size, name, type) => new File([new Uint8Array(size)], name, { type, lastModified: 5 });
const drawing = (size) => vi.fn(async () => new Blob([new Uint8Array(size)], { type: 'image/jpeg' }));
const cannotOpen = vi.fn(async () => {
  throw new Error('no decoder');
});

it('keeps the shape, never enlarges, and stays within what a phone can draw', () => {
  expect(fitSize({ width: 6000, height: 8000 })).toEqual({ width: 2000, height: 2666 });
  expect(fitSize({ width: 800, height: 600 })).toEqual({ width: 800, height: 600 });
  const long = fitSize({ width: 1000, height: 40_000 });
  expect(long.width * long.height).toBeLessThanOrEqual(16_000_000);
  expect(long.height / long.width).toBeCloseTo(40, 0);
});

it('makes a photo over 10 MB small enough to send', async () => {
  const big = makeFile(12 * MB, 'IMG.2041.png', 'image/png');
  expect(checkFile(big).code).toBe('FILE_TOO_LARGE');
  const ready = await shrinkPhoto(big, drawing(MB));
  expect(ready).toMatchObject({ name: 'IMG.2041.jpg', type: 'image/jpeg', size: MB, lastModified: 5 });
  expect(checkFile(ready)).toBeNull();
});

it('converts HEIC where the browser can, and otherwise keeps it for the clear message', async () => {
  const heic = makeFile(MB, 'IMG_1.HEIC', 'image/heic');
  expect(await shrinkPhoto(heic, drawing(2 * MB))).toMatchObject({ name: 'IMG_1.jpg', type: 'image/jpeg' });
  const same = await shrinkPhoto(heic, cannotOpen);
  expect(same).toBe(heic);
  expect(checkFile(same).code).toBe('HEIC_NOT_SUPPORTED');
});

it('leaves PDFs, small photos and photos that would grow alone', async () => {
  const draw = drawing(9 * MB);
  const pdf = makeFile(11 * MB, 'paper.pdf', 'application/pdf');
  const small = makeFile(1000, 'page.webp', 'image/webp');
  expect(await shrinkPhoto(pdf, draw)).toBe(pdf);
  expect(await shrinkPhoto(small, draw)).toBe(small);
  expect(draw).not.toHaveBeenCalled();
  const tight = makeFile(2 * MB, 'page.jpg', 'image/jpeg');
  expect(await shrinkPhoto(tight, draw)).toBe(tight);
});
