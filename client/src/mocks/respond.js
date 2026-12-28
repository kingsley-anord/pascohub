import { ApiError } from '@/lib/ApiError';
import { handleAuthError } from '@/lib/auth';
import { trackSlow } from '@/lib/slowRequests';

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;
// React runs effects twice in development. Calls this close together count as one "next call".
const SAME_CALL_MS = 250;

let failedAt = null;

function readMockMode() {
  return new URLSearchParams(globalThis.location?.search).get('mock');
}

/** `?mock=error` fails the next call once, so "Try again" then works. */
function shouldFail() {
  if (readMockMode() !== 'error') {
    failedAt = null;
    return false;
  }
  failedAt ??= Date.now();
  return Date.now() - failedAt < SAME_CALL_MS;
}

async function run(handler, emptyResult) {
  const mustFail = shouldFail();
  const isEmpty = readMockMode() === 'empty' && emptyResult !== undefined;
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (mustFail) {
    throw new ApiError('SERVER_ERROR', 'Something went wrong on our side. Try again.', { status: 500 });
  }
  if (isEmpty) return structuredClone(emptyResult);
  try {
    return structuredClone(handler());
  } catch (error) {
    handleAuthError(error);
    throw error;
  }
}

/**
 * Answers like the API would: after a short delay, with a copy of what `handler` returns.
 * Lists also pass `emptyResult`, which `?mock=empty` in the page URL returns instead.
 */
export function respond(handler, emptyResult) {
  return trackSlow(run(handler, emptyResult));
}
