import { ApiError } from './ApiError';

export const STALLED_AFTER_MS = 45_000;
export const NO_ANSWER_AFTER_MS = 150_000; // the server can need a minute to wake up, then has the photos to work on

/** A lost connection, in words that say what to do next. `isSent`: everything had left the phone. */
function connectionError({ isSent, isStalled }) {
  if (isSent) {
    return new ApiError(
      'NO_ANSWER',
      "Your files were sent, but we lost the connection before PascoBooks answered. Look at your profile: if the paper isn't there, upload it again. Your details stay here.",
    );
  }
  if (navigator.onLine === false) {
    return new ApiError('OFFLINE', "You're offline. Connect to the internet, then upload again. Your details are still here.");
  }
  if (isStalled) {
    return new ApiError(
      'CONNECTION_TOO_SLOW',
      'Your internet is too slow right now, so the upload stopped. Move to a better connection, then upload again. Your details are still here.',
    );
  }
  return new ApiError(
    'NETWORK_ERROR',
    'The connection was lost while sending. Check your internet, then upload again. Your details are still here.',
  );
}

/**
 * Posts a FormData and resolves to { status, text }. fetch can't tell how much has been sent, so this uses the older
 * XMLHttpRequest. `onProgress` gets the share sent, from 0 to 1. Gives up when nothing moves for a long time.
 */
export function sendForm(url, { headers, body, onProgress }) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    let isSent = false;
    let isStalled = false;
    let timer;
    const wait = (time) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        isStalled = true;
        request.abort();
      }, time);
    };

    request.upload.onprogress = ({ loaded, total }) => {
      onProgress?.(total ? loaded / total : 0);
      wait(STALLED_AFTER_MS);
    };
    request.upload.onload = () => {
      isSent = true;
      onProgress?.(1);
      wait(NO_ANSWER_AFTER_MS);
    };
    request.onload = () => {
      clearTimeout(timer);
      resolve({ status: request.status, text: request.responseText });
    };
    request.onerror = request.onabort = () => {
      clearTimeout(timer);
      reject(connectionError({ isSent, isStalled }));
    };

    request.open('POST', url);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.send(body);
    wait(STALLED_AFTER_MS);
  });
}
