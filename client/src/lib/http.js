import { ApiError } from './ApiError';
import { getToken, handleAuthError } from './auth';
import { config } from './config';
import { sendForm } from './sendForm';
import { trackSlow } from './slowRequests';

function buildUrl(path, query = {}) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(name, value);
  }
  const search = params.toString();
  return `${config.apiUrl}${path}${search ? `?${search}` : ''}`;
}

function toError(status, body) {
  const { code, message, fields } = body?.error ?? {};
  return new ApiError(code ?? 'SERVER_ERROR', message ?? 'Something went wrong on our side. Try again.', {
    status,
    fields,
  });
}

function checkConfig() {
  if (!config.apiUrl) {
    throw new ApiError(
      'CONFIG_ERROR',
      'The app has no API address. Set VITE_API_URL, or VITE_USE_MOCKS=true, in client/.env and restart.',
    );
  }
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function send(method, path, { query, body } = {}) {
  checkConfig();
  const headers = authHeaders();
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', "We can't reach PascoBooks. Check your connection and try again.");
  }

  if (!response.ok) {
    const error = toError(response.status, await response.json().catch(() => null));
    handleAuthError(error);
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Sends files. The "waking up" notice only counts the wait after they have left: before that, the phone is the slow one. */
async function upload(path, form, { onProgress } = {}) {
  checkConfig();
  let markSent;
  const sent = new Promise((resolve) => (markSent = resolve));
  // The browser sets the multipart header itself.
  const answer = sendForm(buildUrl(path), {
    headers: authHeaders(),
    body: form,
    onProgress: (share) => {
      onProgress?.(share);
      if (share === 1) markSent();
    },
  });
  await Promise.race([sent, answer]);
  const { status, text } = await trackSlow(answer);
  const body = parseJson(text);
  if (status >= 200 && status < 300 && body) return body;
  const error = toError(status, body);
  handleAuthError(error);
  throw error;
}

const request = (method, path, options) => trackSlow(send(method, path, options));

/** Only a feature's api.js imports this; screens call api.js. */
export const http = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body) => request('POST', path, { body }),
  upload,
  delete: (path) => request('DELETE', path),
};
