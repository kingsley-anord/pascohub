import sharp from 'sharp';

import { AppError } from '../../lib/AppError.js';

const PAGE_WIDTH = 1600;
const THUMB_WIDTH = 400;
const MAX_HEIGHT = 16_383; // the tallest a WebP can be; only a very long screenshot gets near it
const QUALITY = 75;
const MAX_PIXELS = 120_000_000; // above any normal phone photo; stops tiny files that unpack to fill the memory

const shrink = (image, width) =>
  image.resize({ width, height: MAX_HEIGHT, fit: 'inside', withoutEnlargement: true }).webp({ quality: QUALITY });

/**
 * One photo as an upright WebP and its thumbnail (FR-UPL-06). sharp leaves out location and other EXIF
 * data by itself: never call .withMetadata().
 */
export async function processImage(buffer) {
  try {
    const page = await shrink(sharp(buffer, { limitInputPixels: MAX_PIXELS, failOn: 'error' }).rotate(), PAGE_WIDTH).toBuffer();
    return { page, thumb: await shrink(sharp(page), THUMB_WIDTH).toBuffer() };
  } catch {
    throw new AppError('UNSUPPORTED_FILE_TYPE', 415, "We can't open one of those photos. Take it again, or send a screenshot of it.");
  }
}
