import { fileTypeFromBuffer } from 'file-type';
import multer from 'multer';

import { AppError } from '../lib/AppError.js';

const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const PDF = 'application/pdf';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', PDF];

const readForm = multer({
  storage: multer.memoryStorage(), // never the disk (FR-UPL-08)
  limits: { files: MAX_FILES, fileSize: MAX_BYTES, fields: 20, fieldSize: 1000 },
}).array('files[]');

function toUploadError({ code }) {
  if (code === 'LIMIT_FILE_COUNT') return new AppError('TOO_MANY_FILES', 400, `Add at most ${MAX_FILES} photos.`);
  if (code === 'LIMIT_FILE_SIZE') return new AppError('FILE_TOO_LARGE', 413, 'Each file can be at most 10 MB.');
  // Anything else is a form we can't read: cut off, badly made, or with unknown file fields.
  return new AppError('VALIDATION_ERROR', 400, "We couldn't read that upload. Try again.");
}

/** Reads the multipart form into memory: req.body and req.files. */
export function receiveFiles(req, res, next) {
  readForm(req, res, (error) => next(error && toUploadError(error)));
}

/** Checks what the files really are, from their content (FR-UPL-03 to FR-UPL-05), and sets `mimetype` to it. */
export async function checkFiles(req, res, next) {
  const files = req.files ?? [];
  if (files.length === 0) throw new AppError('NO_FILES', 400, 'Add at least one photo or a PDF.');

  for (const file of files) {
    // The name and the browser's type can lie.
    file.mimetype = (await fileTypeFromBuffer(file.buffer))?.mime;
  }
  if (files.some(({ mimetype }) => /^image\/hei[cf]/.test(mimetype))) {
    throw new AppError(
      'HEIC_NOT_SUPPORTED',
      415,
      "iPhone photos (HEIC) can't be used yet. Set the camera to Most Compatible, or take a screenshot of the photo.",
    );
  }
  if (files.some(({ mimetype }) => !ALLOWED_TYPES.includes(mimetype))) {
    throw new AppError('UNSUPPORTED_FILE_TYPE', 415, 'Use JPEG, PNG, WebP or PDF files.');
  }
  if (files.length > 1 && files.some(({ mimetype }) => mimetype === PDF)) {
    throw new AppError('MIXED_FILES', 400, 'Send either photos or one PDF, not both.');
  }
  next();
}
