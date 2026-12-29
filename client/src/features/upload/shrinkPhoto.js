import { isPdf } from './checkFiles';

// The server keeps pages 1600 px wide (FR-UPL-06), so a little more than that loses nothing people can see.
const MAX_WIDTH = 2000;
const MAX_PIXELS = 16_000_000; // the largest canvas an iPhone draws; only very long screenshots get near it
const QUALITY = 0.85;
const SMALL_ENOUGH = 1024 * 1024;

/** The size to draw a photo at: the same shape, never larger than it was. */
export function fitSize({ width, height }) {
  const scale = Math.min(1, MAX_WIDTH / width, Math.sqrt(MAX_PIXELS / (width * height)));
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

/** Draws a photo again as a smaller JPEG. Rejects when the browser can't open it. */
async function redraw(file) {
  const url = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    const image = new Image(); // unlike other ways to read a photo, this turns it upright in every browser
    image.src = url;
    await image.decode();
    Object.assign(canvas, fitSize({ width: image.naturalWidth, height: image.naturalHeight }));
    const context = canvas.getContext('2d');
    context.fillStyle = 'white'; // JPEG has nothing see-through, and would show it black
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = 0; // gives the memory back now: phones have little, and there can be ten photos
  }
}

const isReadyToSend = ({ type, size }) => size <= SMALL_ENOUGH && ['image/jpeg', 'image/png', 'image/webp'].includes(type);

/**
 * A photo made small enough to send, as a new File. HEIC becomes JPEG where the browser can read it. PDFs, small
 * photos and anything the browser can't open come back as they are, and checkFile says what is wrong with them.
 */
export async function shrinkPhoto(file, draw = redraw) {
  if (isPdf(file) || isReadyToSend(file)) return file;
  const blob = await draw(file).catch(() => null);
  const isSmaller = blob && blob.size < file.size;
  const mustConvert = !['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
  if (!blob || (!isSmaller && !mustConvert)) return file;
  return new File([blob], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg', lastModified: file.lastModified });
}
