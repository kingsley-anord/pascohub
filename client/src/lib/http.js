import { ApiError } from './ApiError';
import { getToken, handleAuthError } from './auth';
import { config } from './config';
import { trackSlow } from './slowRequests';

function buildUrl(path, query = {}) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(name, value);
  }
  const search = params.toString();
  return `${config.apiUrl}${path}${search ? `?${search}` : ''}`;
}

async function readError(response) {
  const body = await response.json().catch(() => null);
  const { code, message, fields } = body?.error ?? {};
  return new ApiError(code ?? 'SERVER_ERROR', message ?? 'Something went wrong on our side. Try again.', {
    status: response.status,
    fields,
  });
}

async function send(method, path, { query, body } = {}) {
  if (!config.apiUrl) {
    throw new ApiError(
      'CONFIG_ERROR',
      'The app has no API address. Set VITE_API_URL, or VITE_USE_MOCKS=true, in client/.env and restart.',
    );
  }

  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  // The browser sets the multipart header itself for FormData (uploads).
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined || isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', "We can't reach PascoHub. Check your connection and try again.");
  }

  if (!response.ok) {
    const error = await readError(response);
    handleAuthError(error);
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

const request = (method, path, options) => trackSlow(send(method, path, options));

/** Only a feature's api.js imports this; screens call api.js. */
export const http = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body) => request('POST', path, { body }),
  delete: (path) => request('DELETE', path),
};
