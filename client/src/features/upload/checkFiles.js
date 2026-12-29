export const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const PDF = 'application/pdf';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', PDF];
const HEIC = /^image\/hei[cf]/;

/**
 * What the file picker offers. An iPhone or iPad turns HEIC into JPEG by itself, but only when HEIC is not on the
 * list. Elsewhere it is on the list, or those photos could not be tapped, with no reason given.
 */
export function getAcceptedTypes({ userAgent, maxTouchPoints }) {
  const isIPhoneOrIPad = /iPhone|iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  return [...ALLOWED_TYPES, ...(isIPhoneOrIPad ? [] : ['.heic', '.heif'])].join(',');
}

const EXTENSION_TYPES = { heic: 'image/heic', heif: 'image/heif', pdf: PDF };

/** The browser's type, or a guess from the name: some phones leave the type empty. */
function typeOf({ type, name }) {
  return type || EXTENSION_TYPES[name.split('.').at(-1).toLowerCase()] || '';
}

export const isPdf = (file) => typeOf(file) === PDF;

/** What is wrong with one file, as the API would say it, or null. An unknown type is left to the API. */
export function checkFile(file) {
  const type = typeOf(file);
  if (file.size > MAX_BYTES) {
    return { code: 'FILE_TOO_LARGE', status: 413, message: 'Each file can be at most 10 MB.' };
  }
  if (HEIC.test(type)) {
    return {
      code: 'HEIC_NOT_SUPPORTED',
      status: 415,
      message:
        "iPhone photos (HEIC) can't be used yet. Set the camera to Most Compatible, or take a screenshot of the photo.",
    };
  }
  if (type && !ALLOWED_TYPES.includes(type)) {
    return { code: 'UNSUPPORTED_FILE_TYPE', status: 415, message: 'Use JPEG, PNG, WebP or PDF files.' };
  }
  return null;
}

/** The same for all the files of one paper (FR-UPL-03 to FR-UPL-05). The API's own check is final. */
export function checkFiles(files) {
  if (files.length === 0) {
    return { code: 'NO_FILES', status: 400, message: 'Add at least one photo or a PDF.' };
  }
  if (files.length > MAX_FILES) {
    return { code: 'TOO_MANY_FILES', status: 400, message: `Add at most ${MAX_FILES} photos.` };
  }
  const problem = files.map(checkFile).find(Boolean);
  if (problem) return problem;
  if (files.length > 1 && files.some(isPdf)) {
    return { code: 'MIXED_FILES', status: 400, message: 'Send either photos or one PDF, not both.' };
  }
  return null;
}
