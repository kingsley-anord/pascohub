import { v2 as cloudinary } from 'cloudinary';

import { env } from '../config/env.js';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Cloudinary keeps PDFs as "image" too, so they open in the browser's viewer. Deleting a file needs the
// type it was uploaded with, and having only one means `storageKey` is enough to delete any file.
const RESOURCE_TYPE = 'image';

// A plain message only: Cloudinary's own error objects can carry the request, and with it the API key.
function toError(action, error) {
  const failure = new Error(`Cloudinary could not ${action}: ${error?.message ?? 'no answer'}`);
  failure.isBadFile = error?.http_code === 400 && /^Invalid image file/i.test(error.message);
  return failure;
}

/** The key a file named `name` gets. Known before uploading, so a failed upload can be cleaned up too. */
export const toStorageKey = (name) => `${env.CLOUDINARY_FOLDER}/${name}`;

/** A thumbnail's name or key is always its page's plus "_thumb". */
export const toThumbName = (name) => `${name}_thumb`;

/** Every Cloudinary key behind one PaperFile row. PDFs have no thumbnail. */
export const toFileKeys = ({ storageKey, thumbUrl }) =>
  thumbUrl ? [storageKey, toThumbName(storageKey)] : [storageKey];

/**
 * The first page of a stored PDF as a picture, 400 px wide like a photo's thumbnail. Cloudinary makes it when it is first
 * asked for and keeps it, so it works for PDFs from before too and nothing is stored in the database.
 */
export function toPdfThumbUrl(url) {
  const thumbUrl = url.replace(/\/image\/upload\/(.+)\.pdf$/, '/image/upload/pg_1,c_limit,w_400/$1.jpg');
  return thumbUrl === url ? null : thumbUrl;
}

/** Uploads from memory (FR-UPL-08). Returns its public address and its key. */
export function uploadFile(buffer, name) {
  const options = { folder: env.CLOUDINARY_FOLDER, public_id: name, resource_type: RESOURCE_TYPE };
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(options, (error, result) => {
        if (error || !result) reject(toError('save a file', error));
        else resolve({ url: result.secure_url, storageKey: result.public_id });
      })
      .end(buffer);
  });
}

/** Deletes files. One that isn't there is fine. */
export async function deleteFiles(storageKeys) {
  const options = { resource_type: RESOURCE_TYPE, invalidate: true };
  const results = await Promise.allSettled(
    storageKeys.map((key) => cloudinary.uploader.destroy(key, options)),
  );
  const failed = results.find(({ status }) => status === 'rejected');
  if (failed) throw toError('delete a file', failed.reason?.error ?? failed.reason);
}
