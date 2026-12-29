import { useSyncExternalStore } from 'react';

// The signed-in state: the token (kept across reloads) and the user (kept in memory).
// TODO(Q-012): the token lives in localStorage for the 2-week build.
const TOKEN_KEY = 'pascohub_token';

let user = null;
let memoryToken = null; // used when the browser blocks localStorage
const userListeners = new Set();
const signedOutListeners = new Set();

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? memoryToken;
  } catch {
    return memoryToken;
  }
}

function saveToken(token) {
  memoryToken = token;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage is blocked: the token lasts until the page reloads.
  }
}

/** After sign up or log in: setSession({ token, user }). After /auth/me: setSession({ user }). */
export function setSession({ token, user: nextUser }) {
  if (token) saveToken(token);
  user = nextUser;
  userListeners.forEach((listener) => listener());
}

export function clearSession() {
  saveToken(null);
  user = null;
  userListeners.forEach((listener) => listener());
}

function subscribeToUser(listener) {
  userListeners.add(listener);
  return () => userListeners.delete(listener);
}

/** The signed-in user (OwnAccount) or null. */
export function useCurrentUser() {
  return useSyncExternalStore(subscribeToUser, () => user);
}

/** Whether there is a saved token. True before we know who it belongs to. */
export function useHasToken() {
  return useSyncExternalStore(subscribeToUser, () => getToken() !== null);
}

/** Calls `listener` when a request says the token is missing or expired. Returns an unsubscribe function. */
export function onSignedOut(listener) {
  signedOutListeners.add(listener);
  return () => signedOutListeners.delete(listener);
}

/**
 * Used by http.js and the mocks: a bad token signs the person out everywhere. Someone who comes back with an
 * old login just becomes a guest; only a login that ends while they use the app sends them to log in.
 */
export function handleAuthError(error) {
  if (error?.code !== 'UNAUTHENTICATED') return;
  const wasSignedIn = user !== null;
  clearSession();
  if (wasSignedIn) signedOutListeners.forEach((listener) => listener());
}
